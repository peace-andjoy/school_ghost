const fs = require('fs');
const net = require('net');
const path = require('path');
const tls = require('tls');
let setGlobalDispatcher = null;
let ProxyAgent = null;

try {
  ({ setGlobalDispatcher, ProxyAgent } = require('undici'));
} catch (error) {
  // Node's bundled fetch is available, but explicit proxy support may not be.
}

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'images', 'current');
const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

const DEFAULT_MODEL = 'gpt-image-2';
const DEFAULT_SIZE = '1024x1536';
const DEFAULT_QUALITY = 'medium';

const STYLE = [
  'polished vertical key art for a WeChat mini game',
  'Chinese campus mystery visual novel',
  'cinematic semi-realistic illustration, painterly detail, not anime chibi',
  'moody but readable lighting, suspenseful atmosphere, rich environmental storytelling',
  'deep green, warm amber, muted crimson, and cool blue accents',
  'portrait composition, clean space near top for UI title overlays',
  'no visible text, no logos, no watermark'
].join(', ');

const ASSETS = [
  {
    file: 'club_fair.png',
    title: 'Campus club fair opening scene',
    prompt: [
      STYLE,
      'Scene: evening campus club recruitment fair after light rain, booths with warm lamps, students gathered in soft silhouettes, a detective club table as the focal point, mysterious flyers and investigation props on the table, old school buildings in the background, subtle eerie mist, inviting first-scene energy.'
    ].join('\n')
  },
  {
    file: 'case_file.png',
    title: 'Case file selection scene',
    prompt: [
      STYLE,
      'Scene: a dramatic case folder on a dark wooden desk, scattered clue photos, paper clips, red string, library floor plan, a brass desk lamp, dust particles in warm light, strong central focal object for case selection UI, serious detective mood.'
    ].join('\n')
  },
  {
    file: 'library_entrance.png',
    title: 'Library entrance night scene',
    prompt: [
      STYLE,
      'Scene: university library entrance at night, tall glass doors, stone steps, a few lit windows, wet pavement reflecting yellow light, trees casting long shadows, faint silhouette near the doorway, suspenseful but clear composition.'
    ].join('\n')
  },
  {
    file: 'library_public_area.png',
    title: 'Library public search area',
    prompt: [
      STYLE,
      'Scene: public area inside a campus library, bookshelves, service counter, public speaker, tables, notice board, small clue objects placed naturally around the room, overhead fluorescent and warm desk lighting, designed for hidden-object tapping gameplay.'
    ].join('\n')
  },
  {
    file: 'library_speaker.png',
    title: 'Suspicious library speaker scene',
    prompt: [
      STYLE,
      'Scene: close environmental view of a public announcement speaker mounted in a library corner, bookshelves and ceiling pipes around it, faint sound-wave visual mood, suspicious cable detail, amber rim light and cool shadows, no written labels.'
    ].join('\n')
  },
  {
    file: 'security_room.png',
    title: 'Security room search scene',
    prompt: [
      STYLE,
      'Scene: cramped campus security control room, wall of surveillance monitors, desk with keyboard, walkie-talkie, cables, equipment cabinet, subtle clues placed on monitors and desk, green monitor glow, late-night investigative atmosphere.'
    ].join('\n')
  },
  {
    file: 'suspects.png',
    title: 'Suspects lineup scene',
    prompt: [
      STYLE,
      'Scene: three college students as suspects standing in a dim campus hallway under overhead lights, distinct silhouettes and clothing colors, tense visual-novel lineup, security monitor wall in the background, readable negative space for UI cards, no text.'
    ].join('\n')
  },
  {
    file: 'interrogation.png',
    title: 'Interrogation question scene',
    prompt: [
      STYLE,
      'Scene: quiet student office used as an interrogation room, table lamp, empty chairs, case notes, evidence photos, recorder, dark window reflection, focused center area and dark side panels suitable for choice UI, serious deduction mood.'
    ].join('\n')
  },
  {
    file: 'karaoke_booth.png',
    title: 'Karaoke booth truth reveal',
    prompt: [
      STYLE,
      'Scene: small campus karaoke booth or rehearsal room, karaoke machine screen, microphone, tangled cable, colored LED glow, sound equipment hidden behind a curtain, dramatic truth-reveal lighting, mysterious but not horror-gory.'
    ].join('\n')
  },
  {
    file: 'report.png',
    title: 'Final investigation report',
    prompt: [
      STYLE,
      'Scene: final detective report board on a desk, organized evidence photos, timeline cards, red thread connections, stamped folder, warm lamp, satisfying case-closed mood, central board readable as a report surface but without legible text.'
    ].join('\n')
  }
];

function parseArgs(argv) {
  const options = {
    diagnose: false,
    dryRun: false,
    only: null,
    model: DEFAULT_MODEL,
    size: DEFAULT_SIZE,
    quality: DEFAULT_QUALITY,
    timeoutMs: 120000
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--diagnose') options.diagnose = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--only') options.only = argv[++i];
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--size') options.size = argv[++i];
    else if (arg === '--quality') options.quality = argv[++i];
    else if (arg === '--timeout-ms') options.timeoutMs = Number(argv[++i]);
    else if (arg === '--help') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function printHelp() {
  console.log([
    'Usage:',
    '  node tools/generate-game-images.js [--diagnose] [--dry-run] [--only file.png] [--model gpt-image-2] [--size 1024x1536] [--quality low|medium|high|auto]',
    '',
    'Environment:',
    '  OPENAI_API_KEY must be set for real generation.',
    '  OPENAI_BASE_URL may be set when using a compatible relay, default https://api.openai.com/v1.',
    '',
    'Examples:',
    '  node tools/generate-game-images.js --diagnose',
    '  node tools/generate-game-images.js --dry-run',
    '  node tools/generate-game-images.js --only library_public_area.png --quality high'
  ].join('\n'));
}

function selectAssets(options) {
  if (!options.only) return ASSETS;
  const selected = ASSETS.filter((asset) => asset.file === options.only);
  if (!selected.length) {
    throw new Error(`No asset matches --only ${options.only}`);
  }
  return selected;
}

function getBaseUrl() {
  return (process.env.OPENAI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function getProxyUrl() {
  return process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    '';
}

function configureProxy() {
  const proxyUrl = getProxyUrl();
  if (!proxyUrl) return 'none';
  if (!setGlobalDispatcher || !ProxyAgent) {
    return 'env-present-but-undici-unavailable';
  }

  setGlobalDispatcher(new ProxyAgent(proxyUrl));
  return proxyUrl;
}

function splitHeaders(rawHeaders) {
  const lines = rawHeaders.split('\r\n');
  const statusLine = lines.shift() || '';
  const match = statusLine.match(/^HTTP\/\d(?:\.\d)?\s+(\d+)/);
  const statusCode = match ? Number(match[1]) : 0;
  const headers = {};

  lines.forEach((line) => {
    const index = line.indexOf(':');
    if (index === -1) return;
    headers[line.slice(0, index).toLowerCase()] = line.slice(index + 1).trim();
  });

  return { statusCode, headers };
}

function decodeChunked(buffer) {
  let cursor = 0;
  const chunks = [];

  while (cursor < buffer.length) {
    const lineEnd = buffer.indexOf('\r\n', cursor, 'utf8');
    if (lineEnd === -1) break;

    const sizeText = buffer.toString('utf8', cursor, lineEnd).split(';')[0];
    const size = Number.parseInt(sizeText, 16);
    if (!Number.isFinite(size)) break;
    cursor = lineEnd + 2;

    if (size === 0) break;
    chunks.push(buffer.subarray(cursor, cursor + size));
    cursor += size + 2;
  }

  return Buffer.concat(chunks);
}

function readHttpResponse(socket, timeoutMs) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    socket.on('data', (chunk) => chunks.push(chunk));
    socket.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    socket.on('end', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(Buffer.concat(chunks));
    });
  });
}

function parseHttpResponse(buffer) {
  const separator = Buffer.from('\r\n\r\n');
  const headerEnd = buffer.indexOf(separator);
  if (headerEnd === -1) {
    throw new Error('HTTP response did not include headers');
  }

  const { statusCode, headers } = splitHeaders(buffer.subarray(0, headerEnd).toString('utf8'));
  let body = buffer.subarray(headerEnd + separator.length);

  if ((headers['transfer-encoding'] || '').toLowerCase().includes('chunked')) {
    body = decodeChunked(body);
  }

  return {
    statusCode,
    headers,
    bodyText: body.toString('utf8')
  };
}

function connectProxy(proxyUrl, targetUrl, timeoutMs) {
  return new Promise((resolve, reject) => {
    const proxy = new URL(proxyUrl);
    if (proxy.protocol !== 'http:') {
      reject(new Error(`Only http:// proxy URLs are supported by this script, got ${proxy.protocol}`));
      return;
    }

    const target = new URL(targetUrl);
    const proxyPort = Number(proxy.port || 80);
    const socket = net.connect(proxyPort, proxy.hostname);
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error(`Proxy connection timed out after ${timeoutMs}ms: ${proxyUrl}`));
    }, timeoutMs);

    socket.once('connect', () => {
      const connectRequest = [
        `CONNECT ${target.hostname}:443 HTTP/1.1`,
        `Host: ${target.hostname}:443`,
        'Proxy-Connection: Keep-Alive',
        '',
        ''
      ].join('\r\n');
      socket.write(connectRequest);
    });

    let buffered = Buffer.alloc(0);
    socket.on('data', function onData(chunk) {
      buffered = Buffer.concat([buffered, chunk]);
      const headerEnd = buffered.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;

      socket.off('data', onData);
      clearTimeout(timer);
      const { statusCode } = splitHeaders(buffered.subarray(0, headerEnd).toString('utf8'));
      if (statusCode !== 200) {
        socket.destroy();
        reject(new Error(`Proxy CONNECT failed with HTTP ${statusCode}`));
        return;
      }

      const leftover = buffered.subarray(headerEnd + 4);
      const secureSocket = tls.connect({
        socket,
        servername: target.hostname
      }, () => {
        if (leftover.length) secureSocket.unshift(leftover);
        resolve(secureSocket);
      });
      secureSocket.once('error', reject);
    });

    socket.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

async function requestJsonViaHttpProxy(url, apiKey, body, options, proxyUrl) {
  const target = new URL(url);
  const payload = body ? JSON.stringify(body) : '';
  const socket = await connectProxy(proxyUrl, url, options.timeoutMs);

  const headers = [
    `${body ? 'POST' : 'GET'} ${target.pathname}${target.search} HTTP/1.1`,
    `Host: ${target.hostname}`,
    'User-Agent: school-ghost-image-generator/1.0',
    'Accept: application/json',
    `Authorization: Bearer ${apiKey}`,
    'Content-Type: application/json',
    `Content-Length: ${Buffer.byteLength(payload)}`,
    'Connection: close',
    '',
    payload
  ].join('\r\n');

  socket.write(headers);
  const rawResponse = await readHttpResponse(socket, options.timeoutMs);
  const response = parseHttpResponse(rawResponse);
  const json = response.bodyText ? JSON.parse(response.bodyText) : {};

  if (response.statusCode < 200 || response.statusCode >= 300) {
    const message = json.error && json.error.message
      ? json.error.message
      : `HTTP ${response.statusCode}`;
    throw new Error(message);
  }

  return json;
}

function formatFetchError(error, url) {
  const details = [
    `Network request failed for ${url}.`,
    `Node error: ${error.message}`
  ];

  if (error.cause) {
    if (error.cause.code) details.push(`Cause code: ${error.cause.code}`);
    if (error.cause.message) details.push(`Cause message: ${error.cause.message}`);
  }

  if (getProxyUrl()) {
    details.push(`Proxy env var is set: ${getProxyUrl()}`);
  } else {
    details.push('No HTTPS_PROXY/HTTP_PROXY env var is visible to this process.');
  }

  details.push('Try --diagnose first, or verify the same shell can reach https://api.openai.com/v1/models.');
  return details.join('\n');
}

async function requestJson(url, apiKey, body, options) {
  const proxyUrl = getProxyUrl();
  if (proxyUrl) {
    return requestJsonViaHttpProxy(url, apiKey, body, options, proxyUrl);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);

  try {
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload.error && payload.error.message
        ? payload.error.message
        : `HTTP ${response.status}`;
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out after ${options.timeoutMs}ms: ${url}`);
    }
    if (error.message === 'fetch failed') {
      throw new Error(formatFetchError(error, url));
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function generateImage(asset, options, apiKey) {
  const url = `${getBaseUrl()}/images/generations`;
  const body = {
    model: options.model,
    prompt: asset.prompt,
    size: options.size,
    quality: options.quality,
    output_format: 'png'
  };

  const payload = await requestJson(url, apiKey, body, options);

  const first = payload.data && payload.data[0];
  if (!first || !first.b64_json) {
    throw new Error('Image response did not include data[0].b64_json');
  }

  return Buffer.from(first.b64_json, 'base64');
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const assets = selectAssets(options);
  const proxyStatus = configureProxy();

  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log(`base_url=${getBaseUrl()}`);
  console.log(`proxy=${proxyStatus}`);
  console.log(`model=${options.model} size=${options.size} quality=${options.quality}`);
  assets.forEach((asset) => {
    console.log(`- ${asset.file}: ${asset.title}`);
  });

  if (options.dryRun) {
    console.log('dry run: no API requests sent and no images overwritten');
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set. Set it in your shell before running this script.');
  }

  if (options.diagnose) {
    const payload = await requestJson(`${getBaseUrl()}/models`, apiKey, null, options);
    const count = Array.isArray(payload.data) ? payload.data.length : 0;
    console.log(`diagnose ok: /models returned ${count} models`);
    return;
  }

  for (const asset of assets) {
    const outPath = path.join(OUT_DIR, asset.file);
    const tmpPath = `${outPath}.tmp`;
    console.log(`generating ${asset.file}...`);
    const png = await generateImage(asset, options, apiKey);
    fs.writeFileSync(tmpPath, png);
    fs.renameSync(tmpPath, outPath);
    console.log(`saved ${path.relative(ROOT, outPath)}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
