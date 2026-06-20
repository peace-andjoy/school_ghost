/**
 * game-web.js
 * 将原微信小游戏 js/main.js 的逻辑完整移植到浏览器 Canvas，
 * 不依赖任何 wx.* API，自带全部绘图函数。
 */

// ─── 游戏数据（来自原版 js/data/story.js）───────────────────────────────────
const CASE_TITLE   = '图书馆深夜的神秘歌声';
const SEARCH_LIMIT = 90;

const STORY_FLOW = [
  'prologue','caseSelect','intro','searchA','bridge','searchB','preQuestion','question','truth','result'
];

const scenes = {
  prologue: {
    eyebrow:'入社说明', title:'百团大战',
    dialogue:[
      {speaker:'旁白', text:'开学一个月后，学校的"百团大战"开始了。'},
      {speaker:'旁白', text:'操场上全是帐篷和传单，广播里一遍遍报着社团名字。'},
      {speaker:'旁白', text:'你本来只是路过，却在角落看见一张有点旧的海报。'},
      {speaker:'你',   text:'校园怪谈调查社……这名字听起来不像正经社团。'},
      {speaker:'旁白', text:'海报下面写着：招新中，胆量不限，能写报告优先。'},
      {speaker:'旁白', text:'你犹豫了一会儿，还是走向了那张桌子。'},
    ],
    button:'查看第一起案件'
  },
  caseSelect: {
    eyebrow:'案件档案 01', title:CASE_TITLE,
    dialogue:[
      {speaker:'档案', text:'案件 01：图书馆深夜的神秘歌声。'},
      {speaker:'档案', text:'地点：校图书馆三楼。时间：23:58。'},
      {speaker:'社长', text:'值班同学说，歌声是从三楼公共区传出来的。'},
      {speaker:'你',   text:'三楼这个时间不是已经闭馆了吗？'},
      {speaker:'社长', text:'所以才需要你去看一眼。别急着害怕，先记线索。'},
    ],
    button:'接受案件'
  },
  intro: {
    eyebrow:'开场', title:'深夜来电',
    dialogue:[
      {speaker:'旁白', text:'夜里 11 点 58 分，你站在图书馆门口。'},
      {speaker:'旁白', text:'自动门慢慢打开，大厅只剩几盏灯还亮着。'},
      {speaker:'你',   text:'这里白天明明很普通，晚上怎么像换了个地方。'},
      {speaker:'社长', text:'先查公共区。越像怪谈，越要从普通设备开始看。'},
      {speaker:'旁白', text:'你打开手机记录，走向三楼。'},
    ],
    button:'进入现场'
  },
  bridge: {
    eyebrow:'线索汇总', title:'声音没有消失',
    dialogue:[
      {speaker:'你',       text:'公共音箱没有播放记录，接收器却有连接痕迹。'},
      {speaker:'值班学生', text:'歌声不是一直响，是突然出来一句，又没了。'},
      {speaker:'社长',     text:'那就不像普通广播。去监控室，看声音出现前谁进过三楼。'},
      {speaker:'旁白',     text:'你把线索拍下来，推开了监控室的门。'},
    ],
    button:'前往监控室'
  },
  preQuestion: {
    eyebrow:'审问前', title:'嫌疑人出现',
    dialogue:[
      {speaker:'旁白',       text:'监控回放里，三个人先后接近过三楼。'},
      {speaker:'管理员',     text:'我只是巡查，三楼最近设备老出问题。'},
      {speaker:'复习学生',   text:'我在背公式，听见歌声以后就什么都背不进去了。'},
      {speaker:'戴耳机同学', text:'我确实进过朗读亭，但只是试一下系统。'},
      {speaker:'社长',       text:'"试一下"通常是事故报告里最常见的开头。'},
    ],
    button:'开始审问'
  },
  truth: {
    eyebrow:'真相', title:'朗读亭 K 歌事故',
    dialogue:[
      {speaker:'你',         text:'真相不是幽灵，是朗读亭被改成了 K 歌房。'},
      {speaker:'旁白',       text:'有人把朗读亭的系统换成了 K 歌界面。'},
      {speaker:'旁白',       text:'音频又连到了遗留的蓝牙设备上，声音才会忽远忽近。'},
      {speaker:'戴耳机同学', text:'我只是想看看朗读亭能不能有更多用途。'},
      {speaker:'社长',       text:'有。现在它的用途是写检讨。'},
    ],
    button:'查看结算'
  },
  result: {
    eyebrow:'结案', title:'调查完成',
    dialogue:[
      {speaker:'旁白',       text:'案件定性：朗读亭非法改装与深夜扰民。'},
      {speaker:'管理员',     text:'我会给朗读亭加锁，也会重新检查音箱权限。'},
      {speaker:'戴耳机同学', text:'那我的沉浸式练歌空间项目……'},
      {speaker:'社长',       text:'沉浸式暂停。先把系统恢复原样。'},
      {speaker:'旁白',       text:'这是你加入调查社后的第一份结案记录。'},
    ],
    button:'重新调查'
  }
};

const searchScenes = {
  searchA: {
    eyebrow:'现场调查 1/2', title:'图书馆公共区域', next:'bridge', hint:'找齐 5 个线索',
    clues:[
      {id:'earbud',   label:'蓝牙耳机',   x:0.15, y:0.15, r:22, size:0.05, icon:'/images/case1/clues/item_earbud-1.png',   note:'耳机指示灯还在闪，像刚断开连接。'},
      {id:'borrow',   label:'借阅记录',   x:0.35, y:0.47, r:24, size:0.09, icon:'/images/case1/clues/item_borrow-1-2.png', note:'深夜没有新增借阅，排除普通访客。'},
      {id:'speaker',  label:'公共音箱',   x:0.88, y:0.10, r:28, size:0.11, icon:'/images/case1/clues/item_speaker-1.png',  note:'音箱通电正常，但没有深夜播放记录。'},
      {id:'keys',     label:'管理员钥匙', x:0.25, y:0.65, r:22, size:0.07, icon:'/images/case1/clues/item_keys-1.png',     note:'钥匙在服务台，没有被临时取走。'},
      {id:'wireless', label:'无线接收器', x:0.75, y:0.65, r:24, size:0.07, icon:'/images/case1/clues/item_wireless-1.png', note:'接收器有连接痕迹，但源头不在公共音箱。'},
    ]
  },
  searchB: {
    eyebrow:'现场调查 2/2', title:'图书馆监控室', next:'preQuestion', hint:'找齐 5 个线索',
    clues:[
      {id:'usb',       label:'U 盘',       x:0.28, y:0.68, r:20, size:0.07, icon:'/images/case1/clues/sc_usb-1.png',      note:'U 盘标签上写着：朗读亭备份 v2。'},
      {id:'songlist',  label:'歌单纸条',   x:0.55, y:0.45, r:22, size:0.09, icon:'/images/case1/clues/sc_songlist-1.png', note:'手写歌单，最后一首圈了红圈：《夜空中最亮的星》。'},
      {id:'logbook',   label:'维修记录本', x:0.38, y:0.68, r:26, size:0.12, icon:'/images/case1/clues/sc_logbook-1.png',  note:'记录里写着：朗读模块备份，K 歌模块替换成功。'},
      {id:'recorder',  label:'录音笔',     x:0.88, y:0.83, r:18, size:0.07, icon:'/images/case1/clues/sc_recorder-1.png', note:'录音笔里存着一段歌声排练，时间戳是昨晚 11:52。'},
      {id:'keys',      label:'设备间钥匙', x:0.64, y:0.52, r:20, size:0.08, icon:'/images/case1/clues/sc_keys-1.png',     note:'钥匙牌上写着：朗读亭设备间。不该放在这里。'},
    ]
  }
};

const suspectCards = [
  {name:'图书馆管理员',     color:'#8398a7', prop:'钥匙',  img:'/images/case1/suspect_manager-1.png'},
  {name:'熬夜复习的学生',   color:'#80b779', prop:'书包',  img:'/images/case1/suspect_student-1.png'},
  {name:'神秘戴耳机同学',   color:'#c982ce', prop:'耳机',  img:'/images/case1/suspect_headphones-1.png'},
];

const evidenceCards = [
  {name:'公共音箱记录',  type:'speaker', img:'/images/case1/evidence_speaker-1.png'},
  {name:'K 歌系统界面', type:'screen',  img:'/images/case1/evidence_screen-1.png'},
  {name:'借阅记录',     type:'paper',   img:'/images/case1/evidence_paper-1.png'},
];

const correctAnswer = {suspect:'神秘戴耳机同学', evidence:'K 歌系统界面'};

// 场景图路径（对应 public/images/case1/）
const SCENE_IMAGES = {
  prologue:    '/images/case1/club_fair.png',
  caseSelect:  '/images/case1/case_file.png',
  intro:       '/images/case1/library_entrance.png',
  searchA:     '/images/case1/library_v2-1.png',
  bridge:      '/images/case1/library_speaker.png',
  searchB:     '/images/case1/security_v3-1.png',
  preQuestion: '/images/case1/suspects_v2-1.png',
  question:    '/images/case1/interrogation.png',
  truth:       '/images/case1/karaoke_booth.png',
  result:      '/images/case1/report.png',
};

// ─── 画布设置 ─────────────────────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

function resize() {
  // 以 9:16 比例适配视口，类似手机竖屏小游戏
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ratio = 9 / 16;
  let W, H;
  if (vw / vh < ratio) { W = vw; H = Math.round(vw / ratio); }
  else                  { H = vh; W = Math.round(vh * ratio); }
  canvas.width  = W;
  canvas.height = H;
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';
}
resize();
window.addEventListener('resize', () => { resize(); });

// ─── 预加载图片 ───────────────────────────────────────────────────────────────
const loadedImages = {};
Object.entries(SCENE_IMAGES).forEach(([key, src]) => {
  const img = new Image();
  img.src = src;
  loadedImages[key] = img;
});
// 预加载线索物品图标
const clueIcons = {};
Object.values(searchScenes).forEach(scene => {
  scene.clues.forEach(clue => {
    if (clue.icon) {
      const img = new Image();
      img.src = clue.icon;
      clueIcons[clue.id] = img;
    }
  });
});

// 预加载嫌疑人和证据图片
const cardImages = {};
[...suspectCards, ...evidenceCards].forEach(item => {
  if (item.img) {
    const img = new Image();
    img.src = item.img;
    cardImages[item.name] = img;
  }
});

// ─── 游戏主类（完整移植自 js/main.js）────────────────────────────────────────
class Game {
  constructor() {
    this.stage          = STORY_FLOW[0];
    this.buttons        = [];
    this.found          = {};
    this.flyAnimations  = [];
    this.panelCollapsed = false; // 已找到面板折叠状态
    this.panelCollapseAt = 0;   // 自动折叠时间戳（0=不自动折叠）
    this.hintHighlight  = null;
    this.hintCount      = 3;    // 每关可用提示次数
    this.message        = '';
    this.messageUntil   = 0;
    this.selectedSuspect  = null;
    this.selectedEvidence = null;
    this.searchStartedAt  = Date.now();
    this.dialogueIndex    = 0;

    // 触摸 / 鼠标统一处理
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width  / rect.width;
      const scaleY = canvas.height / rect.height;
      this.onTap((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
    });

    this.loop();
  }

  loop() {
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  // ── 输入 ──────────────────────────────────────────────────────────────────
  onTap(x, y) {
    const btn = this.buttons.find(b => this.hitRect(x, y, b));
    if (btn) { btn.onTap(); return; }
    if (scenes[this.stage])     { this.advanceStory(); return; }
    if (this.isSearchStage())   { this.checkClueTap(x, y); }
  }

  isSearchStage() { return Boolean(searchScenes[this.stage]); }

  // ── 状态流转 ──────────────────────────────────────────────────────────────
  go(stage) {
    this.stage         = stage;
    this.message       = '';
    this.dialogueIndex = 0;
    if (this.isSearchStage()) {
      this.searchStartedAt = Date.now();
      this.found[stage] = this.found[stage] || {};
      this.hintCount = 3;
      this.hintHighlight = null;
      this.panelCollapsed = false;
      this.panelCollapseAt = 0;
    }
  }

  advanceStory() {
    const scene    = scenes[this.stage];
    const dialogue = scene.dialogue;
    if (this.dialogueIndex < dialogue.length - 1) { this.dialogueIndex++; return; }
    if (this.stage === 'result') {
      this.found = {}; this.selectedSuspect = null; this.selectedEvidence = null;
    }
    this.go(this.getNextStage(this.stage));
  }

  getNextStage(stage) {
    const i = STORY_FLOW.indexOf(stage);
    return (i === -1 || i === STORY_FLOW.length - 1) ? STORY_FLOW[0] : STORY_FLOW[i + 1];
  }

  checkClueTap(x, y) {
    const scene = searchScenes[this.stage];
    const found = this.found[this.stage] || {};
    const W = canvas.width, H = canvas.height;
    const clue = scene.clues.find(c => {
      const cx = c.x * W, cy = c.y * H;
      return !found[c.id] && Math.hypot(x - cx, y - cy) <= c.r + 14;
    });
    if (!clue) { this.showMessage('这里暂时没有新发现。'); return; }
    found[clue.id] = true;
    this.found[this.stage] = found;
    // 触发飞行动画，找到物品时自动展开面板
    this.expandPanel();
    const foundCount = Object.keys(found).length;
    const panelW  = W * 0.28;
    const slotH   = H * 0.082;
    const headerH = H * 0.044;
    const panelY  = H * 0.14;
    const targetX = W - panelW / 2;                                                   // 面板水平中心
    const targetY = panelY + headerH + 4 + (foundCount - 1) * slotH + slotH * 0.5;  // 对应槽位中心
    this.flyAnimations.push({
      clueId: clue.id,
      label: clue.label,
      note: clue.note,
      embedded: !!scene.embedded,
      startX: clue.x * W,
      startY: clue.y * H,
      targetX,
      targetY,
      startTime: Date.now(),
      duration: 700,
      index: foundCount - 1
    });
    if (Object.keys(found).length === scene.clues.length) {
      setTimeout(() => this.go(scene.next), 1200);
    }
  }

  showMessage(text) { this.message = text; this.messageUntil = Date.now() + 2600; }

  expandPanel() {
    this.panelCollapsed  = false;
    this.panelCollapseAt = Date.now() + 3000; // 3秒后自动折叠
  }

  useHint() {
    if (this.hintCount <= 0) { this.showMessage('提示次数已用完'); return; }
    const scene = searchScenes[this.stage];
    const found = this.found[this.stage] || {};
    const unfound = scene.clues.filter(c => !found[c.id]);
    if (unfound.length === 0) return;
    const clue = unfound[Math.floor(Math.random() * unfound.length)];
    const W = canvas.width, H = canvas.height;
    this.hintHighlight = { x: clue.x * W, y: clue.y * H, r: clue.r + 20, until: Date.now() + 2000 };
    this.hintCount--;
  }

  // ── 渲染总入口 ────────────────────────────────────────────────────────────
  render() {
    const W = canvas.width, H = canvas.height;
    this.buttons = [];

    // 自动折叠面板
    if (!this.panelCollapsed && this.panelCollapseAt > 0 && Date.now() > this.panelCollapseAt) {
      this.panelCollapsed  = true;
      this.panelCollapseAt = 0;
    }

    this.drawBackground(W, H);

    if      (scenes[this.stage])    this.drawStoryScene(scenes[this.stage], W, H);
    else if (this.isSearchStage())  this.drawSearchScene(searchScenes[this.stage], W, H);
    else if (this.stage === 'question') this.drawQuestionScene(W, H);

    this.drawToast(W, H);
  }

  // ── 通用背景 ──────────────────────────────────────────────────────────────
  drawBackground(W, H) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#17231f');
    g.addColorStop(0.5, '#2a3034');
    g.addColorStop(1, '#15171b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ── 剧情界面 ──────────────────────────────────────────────────────────────
  drawStoryScene(scene, W, H) {
    const visualBottom = H * 0.72;
    this.drawSceneImage(this.stage, 0, 0, W, visualBottom, W, H);

    // 顶部眉标 + 标题遮罩
    const grad = ctx.createLinearGradient(0, 0, 0, 80);
    grad.addColorStop(0, 'rgba(0,0,0,0.7)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 80);

    this.drawEyebrow(scene.eyebrow, 22, 30, W);
    this.drawTitle(scene.title, 22, 62, W);

    // 对白框
    const line = scene.dialogue[this.dialogueIndex];
    const boxY = visualBottom;

    ctx.fillStyle = 'rgba(9,11,12,0.95)';
    ctx.fillRect(0, boxY, W, H - boxY);
    ctx.strokeStyle = 'rgba(231,185,90,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, boxY+1); ctx.lineTo(W, boxY+1); ctx.stroke();

    // 说话人
    ctx.fillStyle = '#e7b95a';
    ctx.font = `bold ${Math.round(W*0.042)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.fillText(line.speaker, 22, boxY + 32);

    // 台词
    ctx.fillStyle = '#fff8df';
    ctx.font = `${Math.round(W*0.048)}px "PingFang SC","Microsoft YaHei",Arial`;
    this.wrapText(line.text, 22, boxY + 64, W - 44, Math.round(W*0.062));

    // 进度 + 继续提示
    const isLast = this.dialogueIndex === scene.dialogue.length - 1;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = `${Math.round(W*0.034)}px Arial`;
    ctx.fillText(`${this.dialogueIndex+1}/${scene.dialogue.length}`, W - 54, H - 22);
    ctx.fillStyle = '#e7b95a';
    ctx.font = `bold ${Math.round(W*0.042)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.textAlign = 'right';
    ctx.fillText(isLast ? '▶ ' + scene.button : '▶ 继续', W - 22, H - 22);
    ctx.textAlign = 'left';
  }

  // ── 搜索界面 ──────────────────────────────────────────────────────────────
  drawSearchScene(scene, W, H) {
    const found     = this.found[this.stage] || {};
    const count     = Object.keys(found).length;
    const remaining = Math.max(0, SEARCH_LIMIT - Math.floor((Date.now() - this.searchStartedAt) / 1000));

    // 全屏背景图
    this.drawSceneImage(this.stage, 0, 0, W, H, W, H);

    // 提示高亮（脉冲光圈）
    if (this.hintHighlight && Date.now() < this.hintHighlight.until) {
      const hl = this.hintHighlight;
      const elapsed = Date.now() - (hl.until - 2000);
      const pulse = 0.5 + 0.5 * Math.sin(elapsed / 150);
      ctx.strokeStyle = `rgba(231,185,90,${0.4 + pulse * 0.6})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hl.x, hl.y, hl.r + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hl.x, hl.y, hl.r * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 未找到的线索物品图标（浮于背景上层，可点击）
    // embedded 模式：线索已画入背景图，不叠加独立图标
    if (!scene.embedded) {
      scene.clues.forEach(clue => {
        if (found[clue.id]) return;
        const cx = clue.x * W, cy = clue.y * H;
        const iconSize = (clue.size || 0.08) * W;
        const icon = clueIcons[clue.id];
        if (icon && icon.naturalWidth) {
          // 1. 桌面投影椭圆（让物品看起来平放在桌上）
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.beginPath();
          ctx.ellipse(cx, cy + iconSize * 0.42, iconSize * 0.45, iconSize * 0.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 2. 图标本体（带轻微蓝绿环境光色调）
          ctx.save();
          ctx.globalAlpha = 0.88;
          ctx.drawImage(icon, cx - iconSize / 2, cy - iconSize / 2, iconSize, iconSize);
          // 3. 蓝绿色环境光叠层（模拟监控屏幕光照）
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.25;
          ctx.fillStyle = '#3a5560';
          ctx.fillRect(cx - iconSize / 2, cy - iconSize / 2, iconSize, iconSize);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(231,185,90,0.7)';
          ctx.beginPath();
          ctx.arc(cx, cy, clue.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1a1b1d';
          ctx.font = `bold ${Math.round(clue.r)}px "PingFang SC","Microsoft YaHei",Arial`;
          ctx.textAlign = 'center';
          ctx.fillText(clue.label.charAt(0), cx, cy + clue.r * 0.3);
          ctx.textAlign = 'left';
        }
      });
    }

    // 顶部 HUD 遮罩
    const hudH = H * 0.18;
    const gHud = ctx.createLinearGradient(0, 0, 0, hudH);
    gHud.addColorStop(0, 'rgba(0,0,0,0.78)');
    gHud.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gHud;
    ctx.fillRect(0, 0, W, hudH);

    this.drawEyebrow(scene.eyebrow, 22, 28, W);
    this.drawTitle(scene.title, 22, 56, W);
    this.drawSmallText(`${scene.hint}  ${count}/${scene.clues.length}`, 22, 84, W);

    // 倒计时
    const timerColor = remaining < 20 ? '#ff6b6b' : '#e7b95a';
    ctx.fillStyle = timerColor;
    ctx.font = `bold ${Math.round(W*0.04)}px Arial`;
    ctx.textAlign = 'right';
    ctx.fillText(`${remaining}s`, W - 20, 84);
    ctx.textAlign = 'left';

    // 右侧"已找到"面板（向右折叠）
    const panelW     = W * 0.28;
    const slotH      = H * 0.082;
    const headerH    = H * 0.044;
    const panelY     = H * 0.14;
    const foundClues = scene.clues.filter(c => found[c.id]);

    // 把手尺寸（折叠态露出的竖条）
    const handleW = W * 0.055;
    const handleH = H * 0.13;
    const handleX = W - handleW;
    const handleY = panelY;

    if (this.panelCollapsed) {
      // ── 折叠态：右侧竖条把手 ──
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      this.roundRect(handleX, handleY, handleW, handleH, handleW * 0.4, true, false);
      ctx.strokeStyle = 'rgba(231,185,90,0.5)';
      ctx.lineWidth = 1;
      this.roundRect(handleX, handleY, handleW, handleH, handleW * 0.4, false, true);

      // 箭头 ◀ 展开方向
      ctx.fillStyle = '#e7b95a';
      ctx.font = `bold ${Math.round(W * 0.04)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('◀', handleX + handleW / 2, handleY + handleH * 0.38);

      // 数量徽章
      if (foundClues.length > 0) {
        ctx.fillStyle = '#fff8df';
        ctx.font = `bold ${Math.round(W * 0.036)}px "PingFang SC","Microsoft YaHei",Arial`;
        ctx.fillText(foundClues.length, handleX + handleW / 2, handleY + handleH * 0.72);
      }
      ctx.textAlign = 'left';

      this.buttons.push({ x: handleX, y: handleY, width: handleW, height: handleH,
        onTap: () => { this.expandPanel(); } });

    } else {
      // ── 展开态：完整面板从右侧滑入 ──
      const panelX = W - panelW;
      const bodyH  = foundClues.length > 0 ? foundClues.length * slotH + 6 : 0;
      const totalH = headerH + bodyH;

      // 面板主体
      ctx.fillStyle = 'rgba(0,0,0,0.70)';
      this.roundRect(panelX, panelY, panelW, totalH, 10, true, false);
      ctx.strokeStyle = 'rgba(231,185,90,0.5)';
      ctx.lineWidth = 1;
      this.roundRect(panelX, panelY, panelW, totalH, 10, false, true);

      // 标题行
      ctx.fillStyle = 'rgba(231,185,90,0.18)';
      this.roundRect(panelX, panelY, panelW, headerH, 10, true, false);

      // 折叠箭头放在标题行右端，文字居中不重叠
      const arrowW = headerH;                     // 右端箭头区宽度
      const textAreaW = panelW - arrowW;          // 文字可用宽度

      // 箭头背景块（右端）
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      this.roundRect(panelX + textAreaW, panelY, arrowW, headerH, 6, true, false);
      ctx.fillStyle = '#e7b95a';
      ctx.font = `bold ${Math.round(W * 0.034)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('▶', panelX + textAreaW + arrowW / 2, panelY + headerH * 0.70);
      this.buttons.push({ x: panelX + textAreaW, y: panelY, width: arrowW, height: headerH,
        onTap: () => { this.panelCollapsed = true; } });

      // 标题文字居中在文字区
      ctx.fillStyle = '#fff8df';
      ctx.font = `bold ${Math.round(W * 0.03)}px "PingFang SC","Microsoft YaHei",Arial`;
      ctx.fillText(`已找到 ${foundClues.length}/${scene.clues.length}`,
        panelX + textAreaW / 2, panelY + headerH * 0.70);
      ctx.textAlign = 'left';

      // 物品列表
      foundClues.forEach((clue, i) => {
        const slotY    = panelY + headerH + 4 + i * slotH;
        const iconSize = slotH * 0.78;
        const icon     = scene.embedded ? null : clueIcons[clue.id];
        let textStartX;
        if (icon && icon.naturalWidth) {
          ctx.drawImage(icon, panelX + 5, slotY + (slotH - iconSize) * 0.5, iconSize, iconSize);
          textStartX = panelX + 5 + iconSize + 4;
        } else {
          // embedded 或无图标：画勾号，文字紧跟其后
          ctx.fillStyle = '#72d39a';
          ctx.font = `bold ${Math.round(W * 0.03)}px "PingFang SC","Microsoft YaHei",Arial`;
          ctx.fillText('✓', panelX + 7, slotY + slotH * 0.65);
          textStartX = panelX + 7 + Math.round(W * 0.035);
        }
        ctx.fillStyle = '#fff8df';
        const fontSize = Math.round(W * 0.024);
        ctx.font = `${fontSize}px "PingFang SC","Microsoft YaHei",Arial`;
        const maxLabelW  = panelX + panelW - textStartX - 6;
        let labelText = clue.label;
        while (ctx.measureText(labelText).width > maxLabelW && labelText.length > 1) {
          labelText = labelText.slice(0, -1);
        }
        ctx.fillText(labelText, textStartX, slotY + slotH * 0.62);
      });
    }

    // 飞行动画（物品图片放大再飞到面板）
    const now = Date.now();
    this.flyAnimations = this.flyAnimations.filter(anim => {
      const t = Math.min(1, (now - anim.startTime) / anim.duration);
      const ease = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const cx = anim.startX + (anim.targetX - anim.startX) * ease;
      const cy = anim.startY + (anim.targetY - anim.startY) * ease;
      // 前30%放大到2倍，后70%缩到目标大小
      const scale = t < 0.3 ? 1 + (t / 0.3) * 1.5 : 2.5 - ease * 1.8;
      const size = 40 * scale;
      ctx.globalAlpha = 1 - t * 0.2;
      const icon = clueIcons[anim.clueId];
      if (anim.embedded) {
        // embedded 模式：发光高亮圈 + 标签名
        ctx.strokeStyle = '#e7b95a';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(231,185,90,0.6)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(231,185,90,0.3)';
        ctx.fill();
        ctx.fillStyle = '#fff8df';
        ctx.font = `bold ${Math.round(size * 0.35)}px "PingFang SC","Microsoft YaHei",Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(anim.label, cx, cy + size * 0.12);
        ctx.textAlign = 'left';
      } else if (icon && icon.naturalWidth) {
        ctx.drawImage(icon, cx - size / 2, cy - size / 2, size, size);
      } else {
        // fallback圆形+首字
        ctx.fillStyle = '#e7b95a';
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a1b1d';
        ctx.font = `bold ${Math.round(size * 0.5)}px "PingFang SC","Microsoft YaHei",Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(anim.label.charAt(0), cx, cy + size * 0.15);
        ctx.textAlign = 'left';
      }
      ctx.globalAlpha = 1;
      return t < 1;
    });

    // 底部提示
    const gBot = ctx.createLinearGradient(0, H - H*0.18, 0, H);
    gBot.addColorStop(0, 'rgba(0,0,0,0)');
    gBot.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = gBot;
    ctx.fillRect(0, H - H*0.18, W, H*0.18);

    // 提示按钮（左下角）
    if (count < scene.clues.length) {
      const btnW = W * 0.22, btnH = H * 0.05;
      const btnX = 16, btnY = H - H * 0.16;
      const hasHint = this.hintCount > 0;
      ctx.fillStyle = hasHint ? 'rgba(231,185,90,0.85)' : 'rgba(100,100,100,0.6)';
      this.roundRect(btnX, btnY, btnW, btnH, 8, true, false);
      ctx.fillStyle = hasHint ? '#1a1b1d' : '#888';
      ctx.font = `bold ${Math.round(W*0.032)}px "PingFang SC","Microsoft YaHei",Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(`提示 (${this.hintCount})`, btnX + btnW/2, btnY + btnH * 0.65);
      ctx.textAlign = 'left';
      this.buttons.push({x:btnX, y:btnY, width:btnW, height:btnH, onTap:()=>{ this.useHint(); }});
    }

    let hint;
    if (count === scene.clues.length) {
      hint = '线索已收集完毕，正在整理调查记录…';
    } else if (remaining === 0) {
      hint = '时间到了，不过 Demo 先允许继续调查。';
    } else {
      const left = scene.clues.filter(c => !found[c.id]).map(c => c.label).join('、');
      hint = `待发现线索：${left}`;
    }
    ctx.fillStyle = '#fff8df';
    ctx.font = `${Math.round(W*0.038)}px "PingFang SC","Microsoft YaHei",Arial`;
    this.wrapText(hint, 22, H - 42, W - 44, Math.round(W*0.05));
  }

  // ── 审问推理界面 ──────────────────────────────────────────────────────────
  drawQuestionScene(W, H) {
    this.drawSceneImage('question', 0, 0, W, H, W, H);

    // 顶部蒙层
    const g = ctx.createLinearGradient(0, 0, 0, H*0.22);
    g.addColorStop(0,'rgba(0,0,0,0.75)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H*0.22);

    this.drawEyebrow('审问阶段', 22, 28, W);
    this.drawTitle('指出嫌疑人与关键证据', 22, 60, W);

    // 嫌疑人标题
    this.drawSmallText('选择嫌疑人', 22, H*0.165, W);

    // 嫌疑人卡片
    const gap  = Math.round(W * 0.025);
    const cW   = Math.round((W - 44 - gap * 2) / 3);
    const cH   = Math.round(H * 0.30);
    const cardY = Math.round(H * 0.185);
    suspectCards.forEach((item, i) => {
      const x = 22 + i * (cW + gap);
      const selected = this.selectedSuspect === item.name;
      this.drawSuspectCard(item, x, cardY, cW, cH, selected, W);
      this.buttons.push({x, y:cardY, width:cW, height:cH, onTap:()=>{this.selectedSuspect=item.name;}});
    });

    // 证据标题
    this.drawSmallText('选择关键证据', 22, cardY + cH + 24, W);

    // 证据卡片
    const eH  = Math.round(H * 0.17);
    const eY  = cardY + cH + 40;
    evidenceCards.forEach((item, i) => {
      const x = 22 + i * (cW + gap);
      const selected = this.selectedEvidence === item.name;
      this.drawEvidenceCard(item, x, eY, cW, eH, selected, W);
      this.buttons.push({x, y:eY, width:cW, height:eH, onTap:()=>{this.selectedEvidence=item.name;}});
    });

    // 提交按钮
    const btnY = eY + eH + 18;
    const btnH = Math.round(H * 0.065);
    this.addButton(22, btnY, W - 44, btnH, '提交推理', () => {
      if (this.selectedSuspect === correctAnswer.suspect &&
          this.selectedEvidence === correctAnswer.evidence) {
        this.go('truth');
      } else {
        this.showMessage('推理还差一点。注意朗读亭里的 K 歌系统——那才是关键证据。');
      }
    }, W);
  }

  // ── 卡片绘制 ──────────────────────────────────────────────────────────────
  drawSuspectCard(item, x, y, w, h, selected, W) {
    // 卡片边框
    ctx.fillStyle   = selected ? 'rgba(231,185,90,0.22)' : 'rgba(8,10,12,0.72)';
    ctx.strokeStyle = selected ? '#e7b95a' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth   = selected ? 2.5 : 1;
    this.roundRect(x, y, w, h, 8, true, true);

    // 人物图片（占上方 70% 高度）
    const imgAreaH = h * 0.68;
    const portrait = cardImages[item.name];
    const cx = x + w / 2;
    if (portrait && portrait.naturalWidth) {
      // cover fit：保持比例居中裁剪
      const scale = Math.max(w / portrait.naturalWidth, imgAreaH / portrait.naturalHeight);
      const sw = w / scale, sh = imgAreaH / scale;
      const sx = (portrait.naturalWidth - sw) / 2;
      const sy = Math.max(0, (portrait.naturalHeight - sh) * 0.1); // 偏上裁，露出脸
      ctx.save();
      ctx.beginPath();
      this.roundRect(x, y, w, imgAreaH, 8, false, false);
      ctx.clip();
      ctx.drawImage(portrait, sx, sy, sw, sh, x, y, w, imgAreaH);
      ctx.restore();
      // 底部淡入遮罩，过渡到名字条
      const grad = ctx.createLinearGradient(0, y + imgAreaH * 0.55, 0, y + imgAreaH);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y + imgAreaH * 0.55, w, imgAreaH * 0.45);
    } else {
      // 降级：色块头像
      const avatarR = Math.round(w * 0.24);
      const cy = y + h * 0.36;
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(cx, cy - avatarR * 0.4, avatarR * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      this.roundRect(cx - avatarR * 0.85, cy - avatarR * 0.05, avatarR * 1.7, h * 0.32, avatarR * 0.35, true, false);
      ctx.fillStyle = item.color;
      this.roundRect(cx - avatarR * 0.68, cy + avatarR * 0.08, avatarR * 1.36, h * 0.24, avatarR * 0.28, true, false);
    }

    // 名字条
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this.roundRect(x, y + imgAreaH, w, h - imgAreaH, 0, true, false);
    ctx.fillStyle = '#fff8df';
    ctx.font = `bold ${Math.round(W * 0.032)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.textAlign = 'center';
    this.wrapCenteredText(item.name, cx, y + imgAreaH + (h - imgAreaH) * 0.62, w - 10, Math.round(W * 0.034));
    ctx.textAlign = 'left';

    // 选中勾
    if (selected) {
      ctx.fillStyle = 'rgba(231,185,90,0.9)';
      ctx.font = `bold ${Math.round(W * 0.048)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', x + w - 14, y + 24);
      ctx.textAlign = 'left';
    }
  }

  drawEvidenceCard(item, x, y, w, h, selected, W) {
    ctx.fillStyle   = selected ? 'rgba(114,211,154,0.22)' : 'rgba(8,10,12,0.72)';
    ctx.strokeStyle = selected ? '#72d39a' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth   = selected ? 2.5 : 1;
    this.roundRect(x, y, w, h, 8, true, true);

    const cx = x + w / 2;
    const imgAreaH = h * 0.65;
    const evidenceImg = cardImages[item.name];
    if (evidenceImg && evidenceImg.naturalWidth) {
      // 等比居中填充图片区域
      const scale = Math.max(w / evidenceImg.naturalWidth, imgAreaH / evidenceImg.naturalHeight);
      const sw = w / scale, sh = imgAreaH / scale;
      const sx = (evidenceImg.naturalWidth - sw) / 2;
      const sy = (evidenceImg.naturalHeight - sh) / 2;
      ctx.save();
      ctx.beginPath();
      this.roundRect(x, y, w, imgAreaH, 8, false, false);
      ctx.clip();
      ctx.drawImage(evidenceImg, sx, sy, sw, sh, x, y, w, imgAreaH);
      ctx.restore();
      const grad = ctx.createLinearGradient(0, y + imgAreaH * 0.5, 0, y + imgAreaH);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y + imgAreaH * 0.5, w, imgAreaH * 0.5);
    } else {
      this.drawEvidenceIcon(item.type, cx, y + imgAreaH * 0.5, w);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this.roundRect(x, y + imgAreaH, w, h - imgAreaH, 0, true, false);
    ctx.fillStyle = '#fff8df';
    ctx.font = `bold ${Math.round(W*0.03)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.textAlign = 'center';
    this.wrapCenteredText(item.name, cx, y + imgAreaH + (h - imgAreaH) * 0.62, w - 10, Math.round(W * 0.032));
    ctx.textAlign = 'left';

    if (selected) {
      ctx.fillStyle = '#72d39a';
      ctx.font = `bold ${Math.round(W*0.05)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', x+w-14, y+22);
      ctx.textAlign = 'left';
    }
  }

  drawEvidenceIcon(type, x, y, w) {
    const s = Math.round(w * 0.18);
    if (type === 'speaker') {
      ctx.fillStyle = '#2a2d31';
      this.roundRect(x-s, y-s*1.4, s*2, s*2.8, s*0.25, true, true);
      ctx.fillStyle = '#121416';
      ctx.beginPath(); ctx.arc(x, y-s*0.5, s*0.6, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y+s*0.7, s*0.7, 0, Math.PI*2); ctx.fill();
    } else if (type === 'screen') {
      ctx.fillStyle = '#121416';
      this.roundRect(x-s*1.2, y-s*0.9, s*2.4, s*1.7, s*0.25, true, true);
      ctx.fillStyle = '#e7b95a';
      ctx.font = `bold ${Math.round(s*0.9)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('K歌', x, y+s*0.3);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#e7d6a8';
      this.roundRect(x-s*0.9, y-s*1.2, s*1.8, s*2.2, s*0.15, true, true);
      ctx.strokeStyle = '#7a6a50'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x-s*0.5, y-s*0.2); ctx.lineTo(x+s*0.5, y-s*0.2);
      ctx.moveTo(x-s*0.5, y+s*0.4); ctx.lineTo(x+s*0.5, y+s*0.4);
      ctx.stroke();
    }
  }

  // ── UI 组件 ──────────────────────────────────────────────────────────────
  addButton(x, y, w, h, text, onTap, W) {
    const g = ctx.createLinearGradient(x, y, x, y+h);
    g.addColorStop(0, '#f0c860'); g.addColorStop(1, '#c9923a');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(231,185,90,0.4)'; ctx.shadowBlur = 12;
    this.roundRect(x, y, w, h, 10, true, false);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1a1b1d';
    ctx.font = `bold ${Math.round((W||canvas.width)*0.048)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(text, x+w/2, y+h*0.65);
    ctx.textAlign = 'left';
    this.buttons.push({x, y, width:w, height:h, onTap});
  }

  drawEyebrow(text, x, y, W) {
    ctx.fillStyle = '#e7b95a';
    ctx.font = `${Math.round((W||canvas.width)*0.034)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.fillText(text, x, y);
  }

  drawTitle(text, x, y, W) {
    ctx.fillStyle = '#fff9e8';
    ctx.font = `bold ${Math.round((W||canvas.width)*0.058)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.shadowColor='rgba(0,0,0,0.8)'; ctx.shadowBlur=6;
    ctx.fillText(text, x, y);
    ctx.shadowBlur=0;
  }

  drawSmallText(text, x, y, W) {
    ctx.fillStyle = '#ded6c6';
    ctx.font = `${Math.round((W||canvas.width)*0.034)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.fillText(text, x, y);
  }

  drawHiddenClue(x, y, r) {
    // 呼吸脉动圈
    const pulse = 0.85 + 0.15 * Math.sin(Date.now() / 500);
    ctx.beginPath();
    ctx.arc(x, y, r * pulse, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(245,214,142,0.10)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,214,142,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  drawFoundClue(x, y, label, W) {
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI*2);
    ctx.fillStyle = '#72d39a';
    ctx.fill();
    ctx.fillStyle = '#0a1f14';
    ctx.font = `bold ${Math.round((W||canvas.width)*0.042)}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('✓', x, y+6);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#dff6e6';
    ctx.font = `${Math.round((W||canvas.width)*0.032)}px "PingFang SC","Microsoft YaHei",Arial`;
    ctx.shadowColor='rgba(0,0,0,0.8)'; ctx.shadowBlur=4;
    ctx.fillText(label, x+18, y+5);
    ctx.shadowBlur=0;
  }

  drawToast(W, H) {
    if (!this.message || Date.now() > this.messageUntil) return;
    const tW = W - 40, tH = 80;
    const tX = 20, tY = H * 0.14;
    ctx.fillStyle = 'rgba(9,11,12,0.92)';
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    this.roundRect(tX, tY, tW, tH, 10, true, true);

    // 关闭按钮（右上角）
    const btnSize = 28;
    const btnX = tX + tW - btnSize - 6;
    const btnY = tY + 6;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    this.roundRect(btnX, btnY, btnSize, btnSize, 6, true, false);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `bold ${Math.round(W * 0.04)}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('×', btnX + btnSize / 2, btnY + btnSize * 0.75);
    ctx.textAlign = 'left';
    this.buttons.push({ x: btnX, y: btnY, width: btnSize, height: btnSize,
      onTap: () => { this.message = ''; this.messageUntil = 0; } });

    // 消息文字（右侧留出关闭按钮的位置）
    ctx.fillStyle = '#fff8df';
    ctx.font = `${Math.round(W*0.036)}px "PingFang SC","Microsoft YaHei",Arial`;
    this.wrapText(this.message, tX + 16, tY + 28, tW - btnSize - 28, Math.round(W * 0.048));
  }

  // ── 场景图绘制（cover 模式）────────────────────────────────────────────────
  drawSceneImage(stage, x, y, w, h, W, H) {
    const img = loadedImages[stage];
    if (!img || !img.naturalWidth) {
      // 兜底渐变
      const g = ctx.createLinearGradient(0, y, 0, y+h);
      g.addColorStop(0, '#101923'); g.addColorStop(0.55, '#2b3134'); g.addColorStop(1, '#17191d');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      return;
    }
    const scale = Math.max(w/img.naturalWidth, h/img.naturalHeight);
    const sw = w/scale, sh = h/scale;
    const sx = (img.naturalWidth - sw)/2, sy = (img.naturalHeight - sh)/2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // ── 工具函数 ──────────────────────────────────────────────────────────────
  wrapText(text, x, y, maxWidth, lineHeight) {
    const chars = [...text]; let line='', cursor=y;
    chars.forEach(ch => {
      const test = line+ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cursor); line=ch; cursor+=lineHeight;
      } else line=test;
    });
    if (line) ctx.fillText(line, x, cursor);
    return cursor + lineHeight;
  }

  wrapCenteredText(text, cx, y, maxWidth, lineHeight) {
    const chars=[...text]; let line='', cursor=y;
    chars.forEach(ch => {
      const test=line+ch;
      if (ctx.measureText(test).width>maxWidth && line) {
        ctx.fillText(line, cx, cursor); line=ch; cursor+=lineHeight;
      } else line=test;
    });
    if (line) ctx.fillText(line, cx, cursor);
  }

  roundRect(x, y, w, h, r, fill, stroke) {
    const rv = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rv, y);
    ctx.arcTo(x+w, y, x+w, y+h, rv);
    ctx.arcTo(x+w, y+h, x, y+h, rv);
    ctx.arcTo(x, y+h, x, y, rv);
    ctx.arcTo(x, y, x+w, y, rv);
    ctx.closePath();
    if (fill)   ctx.fill();
    if (stroke) ctx.stroke();
  }

  hitRect(x, y, rect) {
    return x>=rect.x && x<=rect.x+rect.width && y>=rect.y && y<=rect.y+rect.height;
  }
}

// 启动
new Game();
