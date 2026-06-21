import { canvas } from './render';
import DataBus from './databus';
import Music from './runtime/music';
import {
  CASE_TITLE,
  SEARCH_LIMIT,
  STORY_FLOW,
  correctAnswer,
  evidenceCards,
  scenes,
  searchScenes,
  suspectCards
} from './data/story';

// Canvas 绘制上下文与帧循环兼容层。
const ctx = canvas.getContext('2d');
const requestFrame = typeof requestAnimationFrame === 'function'
  ? requestAnimationFrame
  : canvas.requestAnimationFrame.bind(canvas);

// 读取小游戏窗口尺寸，后续所有布局都按当前屏幕比例计算。
const { windowWidth, windowHeight } = wx.getWindowInfo
  ? wx.getWindowInfo()
  : wx.getSystemInfoSync();

const W = windowWidth;
const H = windowHeight;

// 每个剧情阶段对应的背景图资源，key 需要和 story.js 中的 stage 保持一致。
const SCENE_IMAGES = {
  prologue: 'images/case1/scenes/club_fair.jpg',
  caseSelect: 'images/case1/scenes/case_file.jpg',
  intro: 'images/case1/scenes/library_entrance.jpg',
  searchA: 'images/case1/scenes/library_public_area.jpg',
  bridge: 'images/case1/scenes/library_speaker.jpg',
  searchB: 'images/case1/scenes/security_room.jpg',
  preQuestion: 'images/case1/scenes/suspects.jpg',
  question: 'images/case1/scenes/interrogation.jpg',
  truth: 'images/case1/scenes/karaoke_booth.jpg',
  result: 'images/case1/scenes/report.jpg'
};

// 预创建 wx 图片对象，渲染时直接 drawImage，避免每帧重复加载。
function createSceneImages() {
  return Object.keys(SCENE_IMAGES).reduce((images, key) => {
    const img = wx.createImage();
    img.src = SCENE_IMAGES[key];
    images[key] = img;
    return images;
  }, {});
}

// 游戏主控制器：集中管理状态、输入、剧情推进和所有 Canvas 绘制。
export default class Main {
  // 初始化全局服务、当前关卡状态，并启动触摸监听和渲染循环。
  constructor() {
    GameGlobal.databus = new DataBus();
    GameGlobal.musicManager = new Music();

    this.sceneImages = createSceneImages();
    this.stage = STORY_FLOW[0];
    this.buttons = [];
    this.found = {};
    this.message = '';
    this.messageUntil = 0;
    this.selectedSuspect = null;
    this.selectedEvidence = null;
    this.searchStartedAt = Date.now();
    this.dialogueIndex = 0;

    wx.onTouchStart(this.onTouchStart.bind(this));
    this.loop = this.loop.bind(this);
    this.raf = requestFrame(this.loop);
  }

  // 每帧重绘当前界面，并预约下一帧。
  loop() {
    this.render();
    this.raf = requestFrame(this.loop);
  }

  // 统一处理点击：优先按钮，其次剧情推进，最后搜索场景找线索。
  onTouchStart(event) {
    const touch = event.touches[0];
    const x = touch.clientX;
    const y = touch.clientY;
    const button = this.buttons.find((item) => this.hitRect(x, y, item));

    if (button) {
      button.onTap();
      return;
    }

    if (scenes[this.stage]) {
      this.advanceStory();
      return;
    }

    if (this.isSearchStage()) {
      this.checkClueTap(x, y);
    }
  }

  // 判断当前 stage 是否是限时搜索场景。
  isSearchStage() {
    return Boolean(searchScenes[this.stage]);
  }

  // 切换游戏阶段，并重置对话、提示和搜索计时状态。
  go(stage) {
    this.stage = stage;
    this.message = '';
    this.dialogueIndex = 0;

    if (this.isSearchStage()) {
      this.searchStartedAt = Date.now();
      this.found[stage] = this.found[stage] || {};
    }
  }

  // 推进剧情对白；当前场景读完后进入 STORY_FLOW 的下一个阶段。
  advanceStory() {
    const scene = scenes[this.stage];
    const dialogue = this.getDialogue(scene);

    if (this.dialogueIndex < dialogue.length - 1) {
      this.dialogueIndex += 1;
      return;
    }

    if (this.stage === 'result') {
      this.found = {};
      this.selectedSuspect = null;
      this.selectedEvidence = null;
    }

    this.go(this.getNextStage(this.stage));
  }

  // 根据 STORY_FLOW 查找下一个阶段，末尾回到开头。
  getNextStage(stage) {
    const index = STORY_FLOW.indexOf(stage);
    if (index === -1 || index === STORY_FLOW.length - 1) {
      return STORY_FLOW[0];
    }

    return STORY_FLOW[index + 1];
  }

  // 统一取得对白数组；兼容只有 body 文本的旧数据格式。
  getDialogue(scene) {
    return scene.dialogue || scene.body.map((text) => ({
      speaker: scene.eyebrow,
      text
    }));
  }

  // 搜索场景的线索命中检测，找到全部线索后自动进入下一阶段。
  checkClueTap(x, y) {
    const scene = searchScenes[this.stage];
    const found = this.found[this.stage] || {};
    const clue = scene.clues.find((item) => {
      const cx = item.x * W;
      const cy = item.y * H;
      return !found[item.id] && Math.hypot(x - cx, y - cy) <= item.r + 14;
    });

    if (!clue) {
      this.showMessage('这里暂时没有新发现。');
      return;
    }

    found[clue.id] = true;
    this.found[this.stage] = found;
    this.showMessage(`${clue.label}：${clue.note}`);

    if (Object.keys(found).length === scene.clues.length) {
      setTimeout(() => this.go(scene.next), 650);
    }
  }

  // 显示短暂浮层提示，用于线索反馈和错误推理提示。
  showMessage(text) {
    this.message = text;
    this.messageUntil = Date.now() + 2400;
  }

  // 根据当前 stage 分派到剧情、搜索或问答界面。
  render() {
    this.buttons = [];
    this.drawBackground();

    if (scenes[this.stage]) {
      this.drawStoryScene(scenes[this.stage]);
    } else if (this.isSearchStage()) {
      this.drawSearchScene(searchScenes[this.stage]);
    } else if (this.stage === 'question') {
      this.drawQuestionScene();
    }

    this.drawToast();
  }

  // 通用暗色背景；主要作为图片未加载时的视觉兜底。
  drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#17231f');
    g.addColorStop(0.48, '#2a3034');
    g.addColorStop(1, '#15171b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 7; i += 1) {
      const y = H * 0.18 + i * 62;
      ctx.fillRect(28, y, W - 56, 14);
      ctx.fillRect(40, y + 22, W - 80, 8);
    }

    ctx.fillStyle = 'rgba(245,214,142,0.12)';
    ctx.fillRect(0, 0, W, H * 0.12);
  }

  // 剧情阅读界面：上方场景图，下方对白框。
  drawStoryScene(scene) {
    this.drawStoryVisual(scene);
    this.drawDialogueBox(scene);
  }

  // 绘制剧情场景主视觉和标题遮罩。
  drawStoryVisual(scene) {
    const visualBottom = H * 0.72;
    this.drawSceneImage(this.stage, 0, 0, W, visualBottom);

    ctx.fillStyle = 'rgba(231,185,90,0.16)';
    ctx.fillRect(0, 0, W, 74);
    this.drawEyebrow(scene.eyebrow, 24, 34);
    this.drawTitle(scene.title, 24, 76);
  }

  // 绘制底部对白框、当前对白和进度提示。
  drawDialogueBox(scene) {
    const dialogue = this.getDialogue(scene);
    const line = dialogue[this.dialogueIndex];
    const boxY = H * 0.72;

    ctx.fillStyle = 'rgba(9,11,12,0.92)';
    ctx.fillRect(0, boxY, W, H - boxY);
    ctx.strokeStyle = 'rgba(231,185,90,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, boxY + 1);
    ctx.lineTo(W, boxY + 1);
    ctx.stroke();

    ctx.fillStyle = '#e7b95a';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(line.speaker, 24, boxY + 34);

    ctx.fillStyle = '#fff8df';
    ctx.font = '18px Arial';
    this.wrapText(line.text, 24, boxY + 70, W - 48, 28);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '13px Arial';
    ctx.fillText(`${this.dialogueIndex + 1}/${dialogue.length}`, W - 54, H - 24);
    ctx.fillStyle = '#e7b95a';
    ctx.font = '18px Arial';
    ctx.fillText(this.dialogueIndex === dialogue.length - 1 ? scene.button : '继续', W - 116, H - 24);
  }

  // 以下是旧版 Canvas 手绘场景函数，目前主要保留为备用。
  drawCampusGate(visualBottom) {
    this.drawMoon(W * 0.78, 112, 34);
    this.drawBuilding(38, visualBottom * 0.35, W - 76, visualBottom * 0.44, '调查社');
    this.drawCharacter(W * 0.22, visualBottom * 0.62, '#6aa7e8');
    this.drawCharacter(W * 0.78, visualBottom * 0.62, '#d68b78');
  }

  // 手绘社团招新场景备用图。
  drawClubRecruitment(visualBottom) {
    this.drawTentRow(visualBottom);
    this.drawBuilding(30, visualBottom * 0.24, W - 60, visualBottom * 0.46, '社团招新');
    ctx.fillStyle = '#e7d6a8';
    this.roundRect(W * 0.18, visualBottom * 0.24, W * 0.26, visualBottom * 0.32, 6, true, true);
    ctx.fillStyle = '#2b2521';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'center';
    this.wrapCenteredText('校园怪谈调查社', W * 0.31, visualBottom * 0.34, W * 0.2, 20);
    ctx.textAlign = 'left';
    this.drawCharacter(W * 0.38, visualBottom * 0.66, '#6aa7e8');
    this.drawCharacter(W * 0.68, visualBottom * 0.62, '#d68b78');
    this.drawRecruitmentCrowd(visualBottom);
  }

  // 手绘案件档案备用图。
  drawCaseFile(visualBottom) {
    this.drawPanel(W * 0.16, visualBottom * 0.22, W * 0.68, visualBottom * 0.52);
    ctx.fillStyle = '#e7d6a8';
    this.roundRect(W * 0.2, visualBottom * 0.28, W * 0.6, visualBottom * 0.4, 8, true, false);
    ctx.fillStyle = '#7a2e2e';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('案件 01', W / 2, visualBottom * 0.39);
    ctx.fillStyle = '#2b2521';
    ctx.font = '16px Arial';
    this.wrapText(CASE_TITLE, W * 0.27, visualBottom * 0.48, W * 0.46, 24);
    ctx.textAlign = 'left';
  }

  // 手绘图书馆场景备用图，可选突出可疑音箱。
  drawLibraryScene(visualBottom, suspicious) {
    this.drawMoon(W * 0.82, 96, 28);
    this.drawLightCone(W * 0.5, 72, visualBottom * 0.72);
    this.drawBuilding(24, visualBottom * 0.24, W - 48, visualBottom * 0.52, '图书馆');
    this.drawBookshelves(visualBottom);
    this.drawSpeaker(W * 0.22, visualBottom * 0.43);
    this.drawCharacter(W * 0.55, visualBottom * 0.62, '#6aa7e8');

    if (suspicious) {
      ctx.strokeStyle = '#e7b95a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W * 0.22, visualBottom * 0.43, 48, -0.8, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W * 0.22, visualBottom * 0.43, 68, -0.7, 0.7);
      ctx.stroke();
    }
  }

  // 手绘嫌疑人集合备用图。
  drawSuspectScene(visualBottom) {
    this.drawMonitorWall(visualBottom);
    ['#8398a7', '#80b779', '#c982ce'].forEach((color, index) => {
      this.drawCharacter(W * (0.24 + index * 0.26), visualBottom * 0.58, color);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    this.roundRect(32, visualBottom * 0.18, W - 64, 96, 8, true, true);
    this.drawSmallText('监控回放：23:58 三人先后接近三楼', 52, visualBottom * 0.28);
  }

  // 手绘朗读亭 / K 歌设备备用图。
  drawKaraokeBooth(visualBottom) {
    this.drawBuilding(W * 0.2, visualBottom * 0.2, W * 0.6, visualBottom * 0.5, '朗读亭');
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(W * 0.31, visualBottom * 0.42, W * 0.38, visualBottom * 0.26);
    ctx.fillStyle = '#1b1c1e';
    this.roundRect(W * 0.36, visualBottom * 0.36, W * 0.28, visualBottom * 0.22, 8, true, true);
    ctx.fillStyle = '#e7b95a';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('K 歌系统', W / 2, visualBottom * 0.48);
    ctx.textAlign = 'left';
    this.drawCable(W * 0.5, visualBottom * 0.58, W * 0.75, visualBottom * 0.62);
    this.drawMusicNotes(W * 0.73, visualBottom * 0.34);
    this.drawCharacter(W * 0.5, visualBottom * 0.66, '#c982ce');
  }

  // 手绘结案报告备用图。
  drawResultBoard(visualBottom) {
    this.drawPanel(36, visualBottom * 0.2, W - 72, visualBottom * 0.46);
    ctx.fillStyle = '#fff8df';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('结案报告', W / 2, visualBottom * 0.36);
    ctx.font = '18px Arial';
    ctx.fillText('怪谈等级：人为乌龙', W / 2, visualBottom * 0.48);
    ctx.textAlign = 'left';
  }

  // 搜索界面：展示背景图、倒计时、线索命中区和底部提示。
  drawSearchScene(scene) {
    const found = this.found[this.stage] || {};
    const count = Object.keys(found).length;
    const remaining = Math.max(0, SEARCH_LIMIT - Math.floor((Date.now() - this.searchStartedAt) / 1000));

    this.drawEyebrow(scene.eyebrow, 24, 42);
    this.drawTitle(scene.title, 24, 86);
    this.drawSmallText(`${scene.hint}  ${count}/${scene.clues.length}`, 24, 124);
    this.drawSmallText(`剩余时间 ${remaining}s`, W - 126, 124);
    this.drawSceneProps(this.stage);

    scene.clues.forEach((clue) => {
      const x = clue.x * W;
      const y = clue.y * H;
      if (found[clue.id]) {
        this.drawFoundClue(x, y, clue.label);
      } else {
        this.drawHiddenClue(x, y, clue.r);
      }
    });

    if (count === scene.clues.length) {
      this.drawBottomNote('线索已收集完毕，正在整理调查记录...');
    } else if (remaining === 0) {
      this.drawBottomNote('时间到了，不过 Demo 先允许继续调查。');
    } else {
      const targets = scene.clues
        .filter((clue) => !found[clue.id])
        .map((clue) => clue.label)
        .join('、');
      this.drawBottomNote(`待发现线索：${targets}`);
    }
  }

  // 搜索场景背景。现在直接使用图片；return 后面的手绘内容是旧备用实现。
  drawSceneProps(stage) {
    this.drawSceneImage(stage, 0, 0, W, H);
    return;

    ctx.save();
    ctx.strokeStyle = 'rgba(238,232,210,0.42)';
    ctx.lineWidth = 2;

    if (stage === 'searchA') {
      this.roundRect(34, H * 0.25, W - 68, H * 0.18, 8, false, true);
      this.roundRect(44, H * 0.49, W * 0.36, H * 0.18, 8, false, true);
      this.roundRect(W * 0.56, H * 0.48, W * 0.3, H * 0.22, 8, false, true);
      this.drawSmallText('书架', 54, H * 0.29);
      this.drawSmallText('公共音箱', 56, H * 0.54);
      this.drawSmallText('服务台', W * 0.59, H * 0.54);
      this.drawSmallEarbud(W * 0.18, H * 0.64);
      this.drawSmallPaper(W * 0.73, H * 0.36, '借');
      this.drawSpeaker(W * 0.42, H * 0.77);
      this.drawSmallKey(W * 0.82, H * 0.63);
      this.drawReceiver(W * 0.29, H * 0.45);
    } else {
      this.roundRect(34, H * 0.22, W - 68, H * 0.22, 8, false, true);
      this.roundRect(46, H * 0.52, W * 0.42, H * 0.2, 8, false, true);
      this.roundRect(W * 0.58, H * 0.52, W * 0.28, H * 0.2, 8, false, true);
      this.drawSmallText('监控墙', 52, H * 0.27);
      this.drawSmallText('控制台', 58, H * 0.58);
      this.drawSmallText('设备柜', W * 0.61, H * 0.58);
      this.drawSmallMonitor(W * 0.24, H * 0.36);
      this.drawKaraokeScreen(W * 0.68, H * 0.59);
      this.drawSmallPaper(W * 0.78, H * 0.32, '改');
      this.drawReceiver(W * 0.39, H * 0.67);
      this.drawSmallMic(W * 0.18, H * 0.75);
    }

    ctx.restore();
  }

  // 推理问答界面：选择嫌疑人和关键证据后提交判断。
  drawQuestionScene() {
    this.drawQuestionBackdrop();
    this.drawEyebrow('审问阶段', 24, 38);
    this.drawTitle('指出嫌疑人与关键证据', 24, 78);
    this.drawSmallText('嫌疑人', 24, 126);
    this.drawSuspectChoices();
    this.drawSmallText('关键证据', 24, H * 0.58);
    this.drawEvidenceChoices();

    this.addButton(42, H - 82, W - 84, 50, '提交推理', () => {
      if (
        this.selectedSuspect === correctAnswer.suspect &&
        this.selectedEvidence === correctAnswer.evidence
      ) {
        this.go('truth');
      } else {
        this.showMessage('推理还差一点。公共音箱只是烟雾弹，朗读亭里的 K 歌系统才是关键。');
      }
    });
  }

  // 问答界面背景图和两块选择区域的半透明底。
  drawQuestionBackdrop() {
    this.drawSceneImage('question', 0, 0, W, H);
    ctx.fillStyle = 'rgba(231,185,90,0.12)';
    ctx.fillRect(0, 0, W, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(18, 112, W - 36, H * 0.38);
    ctx.fillRect(18, H * 0.61, W - 36, H * 0.22);
  }

  // 渲染嫌疑人卡片，并注册点击区域。
  drawSuspectChoices() {
    const gap = 10;
    const cardW = (W - 48 - gap * 2) / 3;
    const cardH = H * 0.34;
    const y = 146;

    suspectCards.forEach((item, index) => {
      const x = 24 + index * (cardW + gap);
      const selected = this.selectedSuspect === item.name;
      this.drawSuspectCard(item, x, y, cardW, cardH, selected);
      this.buttons.push({
        x,
        y,
        width: cardW,
        height: cardH,
        onTap: () => {
          this.selectedSuspect = item.name;
        }
      });
    });
  }

  // 单张嫌疑人卡片，负责选中态边框和人物占位形象。
  drawSuspectCard(item, x, y, width, height, selected) {
    ctx.fillStyle = selected ? 'rgba(231,185,90,0.25)' : 'rgba(8,10,12,0.58)';
    ctx.strokeStyle = selected ? '#e7b95a' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = selected ? 3 : 1;
    this.roundRect(x, y, width, height, 8, true, true);

    const cx = x + width / 2;
    this.drawCharacter(cx, y + height * 0.68, item.color);

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    this.roundRect(x + 8, y + height - 46, width - 16, 34, 6, true, false);
    ctx.fillStyle = '#fff8df';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    this.wrapCenteredText(item.name, cx, y + height - 25, width - 24, 16);
    ctx.textAlign = 'left';

    if (selected) {
      ctx.fillStyle = '#e7b95a';
      ctx.font = 'bold 22px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('√', x + width - 20, y + 28);
      ctx.textAlign = 'left';
    }
  }

  // 渲染证据卡片，并注册点击区域。
  drawEvidenceChoices() {
    const gap = 12;
    const cardW = (W - 48 - gap * 2) / 3;
    const cardH = H * 0.17;
    const y = H * 0.61 + 18;

    evidenceCards.forEach((item, index) => {
      const x = 24 + index * (cardW + gap);
      const selected = this.selectedEvidence === item.name;
      this.drawEvidenceCard(item, x, y, cardW, cardH, selected);
      this.buttons.push({
        x,
        y,
        width: cardW,
        height: cardH,
        onTap: () => {
          this.selectedEvidence = item.name;
        }
      });
    });
  }

  // 单张证据卡片，包含证据图标、名称和选中态。
  drawEvidenceCard(item, x, y, width, height, selected) {
    ctx.fillStyle = selected ? 'rgba(114,211,154,0.22)' : 'rgba(8,10,12,0.62)';
    ctx.strokeStyle = selected ? '#72d39a' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = selected ? 3 : 1;
    this.roundRect(x, y, width, height, 8, true, true);
    this.drawEvidenceIcon(item.type, x + width / 2, y + height * 0.36);

    ctx.fillStyle = '#fff8df';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    this.wrapCenteredText(item.name, x + width / 2, y + height - 28, width - 14, 15);
    ctx.textAlign = 'left';
  }

  // 根据证据类型绘制对应的小图标。
  drawEvidenceIcon(type, x, y) {
    if (type === 'speaker') {
      this.drawSpeaker(x, y);
      return;
    }

    if (type === 'screen') {
      ctx.fillStyle = '#121416';
      this.roundRect(x - 32, y - 24, 64, 44, 6, true, true);
      ctx.fillStyle = '#e7b95a';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('K 歌', x, y + 4);
      ctx.textAlign = 'left';
      return;
    }

    ctx.fillStyle = '#e7d6a8';
    this.roundRect(x - 24, y - 30, 48, 58, 4, true, true);
    ctx.strokeStyle = '#7a6a50';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 10);
    ctx.lineTo(x + 14, y - 10);
    ctx.moveTo(x - 14, y + 4);
    ctx.lineTo(x + 14, y + 4);
    ctx.stroke();
  }

  // 以下小物件绘制函数供旧搜索场景和证据图标复用。
  drawSmallEarbud(x, y) {
    ctx.strokeStyle = '#dff6e6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0.2, Math.PI * 1.6);
    ctx.stroke();
    ctx.fillStyle = '#72d39a';
    ctx.beginPath();
    ctx.arc(x + 16, y + 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
  }

  drawSmallPaper(x, y, mark) {
    ctx.fillStyle = '#e7d6a8';
    this.roundRect(x - 20, y - 26, 40, 52, 4, true, true);
    ctx.fillStyle = '#7a2e2e';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(mark, x, y + 6);
    ctx.textAlign = 'left';
  }

  drawSmallKey(x, y) {
    ctx.strokeStyle = '#e7b95a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 8, y, 9, 0, Math.PI * 2);
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 26, y);
    ctx.moveTo(x + 18, y);
    ctx.lineTo(x + 18, y + 10);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  drawReceiver(x, y) {
    ctx.fillStyle = '#20262b';
    this.roundRect(x - 24, y - 16, 48, 32, 6, true, true);
    ctx.strokeStyle = '#72d39a';
    ctx.beginPath();
    ctx.arc(x, y, 22, -0.7, 0.7);
    ctx.arc(x, y, 34, -0.55, 0.55);
    ctx.stroke();
  }

  drawSmallMonitor(x, y) {
    ctx.fillStyle = '#11161c';
    this.roundRect(x - 36, y - 24, 72, 48, 5, true, true);
    ctx.strokeStyle = '#72d39a';
    ctx.beginPath();
    ctx.moveTo(x - 24, y);
    ctx.lineTo(x + 24, y - 8);
    ctx.stroke();
  }

  drawKaraokeScreen(x, y) {
    ctx.fillStyle = '#121416';
    this.roundRect(x - 34, y - 24, 68, 48, 6, true, true);
    ctx.fillStyle = '#e7b95a';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('K 歌', x, y + 5);
    ctx.textAlign = 'left';
  }

  drawSmallMic(x, y) {
    ctx.fillStyle = '#2a2d31';
    this.roundRect(x - 10, y - 28, 20, 34, 10, true, true);
    ctx.strokeStyle = '#dff6e6';
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y + 30);
    ctx.moveTo(x - 16, y + 30);
    ctx.lineTo(x + 16, y + 30);
    ctx.stroke();
  }

  // 以下环境绘制函数是旧手绘场景的基础积木。
  drawTentRow(visualBottom) {
    const y = visualBottom * 0.2;
    const colors = ['#d68b78', '#6aa7e8', '#80b779'];

    colors.forEach((color, index) => {
      const x = 28 + index * (W * 0.29);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + 48);
      ctx.lineTo(x + W * 0.15, y);
      ctx.lineTo(x + W * 0.3, y + 48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.fillRect(x + 10, y + 48, W * 0.3 - 20, 52);
    });
  }

  drawRecruitmentCrowd(visualBottom) {
    const y = visualBottom * 0.74;
    ['#6aa7e8', '#e7b95a', '#80b779', '#d68b78', '#c982ce'].forEach((color, index) => {
      const x = W * (0.14 + index * 0.18);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y - 22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      this.roundRect(x - 9, y - 10, 18, 26, 6, true, false);
    });
  }

  drawLightCone(x, y, height) {
    const g = ctx.createLinearGradient(x, y, x, y + height);
    g.addColorStop(0, 'rgba(245,214,142,0.3)');
    g.addColorStop(1, 'rgba(245,214,142,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 22, y);
    ctx.lineTo(x + 120, y + height);
    ctx.lineTo(x - 120, y + height);
    ctx.closePath();
    ctx.fill();
  }

  drawBookshelves(visualBottom) {
    const shelfY = visualBottom * 0.34;
    const shelfW = W * 0.24;
    [W * 0.16, W * 0.72].forEach((x) => {
      ctx.fillStyle = 'rgba(54,38,29,0.7)';
      this.roundRect(x - shelfW / 2, shelfY, shelfW, visualBottom * 0.3, 6, true, false);
      for (let row = 0; row < 3; row += 1) {
        ctx.fillStyle = 'rgba(245,214,142,0.28)';
        ctx.fillRect(x - shelfW / 2 + 12, shelfY + 24 + row * 40, shelfW - 24, 5);
        for (let col = 0; col < 5; col += 1) {
          ctx.fillStyle = ['#6aa7e8', '#d68b78', '#80b779', '#e7b95a'][col % 4];
          ctx.fillRect(x - shelfW / 2 + 18 + col * 16, shelfY + 7 + row * 40, 9, 24);
        }
      }
    });
  }

  drawMonitorWall(visualBottom) {
    const wallX = 32;
    const wallY = visualBottom * 0.16;
    const screenW = (W - 88) / 3;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    this.roundRect(wallX, wallY, W - 64, visualBottom * 0.28, 8, true, false);

    for (let i = 0; i < 3; i += 1) {
      const x = 44 + i * (screenW + 12);
      ctx.fillStyle = '#11161c';
      this.roundRect(x, wallY + 18, screenW, visualBottom * 0.18, 4, true, true);
      ctx.strokeStyle = 'rgba(114,211,154,0.5)';
      ctx.beginPath();
      ctx.moveTo(x + 12, wallY + 54);
      ctx.lineTo(x + screenW - 12, wallY + 54 + (i - 1) * 8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x + 12, wallY + 28, screenW - 24, 8);
    }
  }

  drawCable(fromX, fromY, toX, toY) {
    ctx.strokeStyle = '#72d39a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.bezierCurveTo(fromX + 60, fromY + 30, toX - 80, toY - 35, toX, toY);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  drawMusicNotes(x, y) {
    ctx.fillStyle = '#e7b95a';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('♪', x, y);
    ctx.font = 'bold 18px Arial';
    ctx.fillText('♫', x + 28, y + 34);
    ctx.fillText('♪', x - 18, y + 58);
  }

  drawBuilding(x, y, width, height, label) {
    ctx.fillStyle = 'rgba(235,229,207,0.14)';
    this.roundRect(x, y, width, height, 8, true, true);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + width * 0.42, y + height * 0.52, width * 0.16, height * 0.48);
    ctx.fillStyle = 'rgba(245,214,142,0.36)';
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        ctx.fillRect(x + 28 + col * (width - 72) / 3, y + 38 + row * 56, 34, 24);
      }
    }
    ctx.fillStyle = '#fff8df';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + width / 2, y + 30);
    ctx.textAlign = 'left';
  }

  drawCharacter(x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - 54, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    this.roundRect(x - 28, y - 30, 56, 76, 12, true, false);
    ctx.fillStyle = color;
    this.roundRect(x - 22, y - 18, 44, 58, 10, true, false);
  }

  drawSpeaker(x, y) {
    ctx.fillStyle = '#2a2d31';
    this.roundRect(x - 26, y - 36, 52, 72, 6, true, true);
    ctx.fillStyle = '#121416';
    ctx.beginPath();
    ctx.arc(x, y - 14, 15, 0, Math.PI * 2);
    ctx.arc(x, y + 18, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMoon(x, y, r) {
    ctx.fillStyle = '#f0d98b';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101923';
    ctx.beginPath();
    ctx.arc(x + r * 0.35, y - r * 0.12, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }

  // 注册并绘制一个可点击按钮。
  addButton(x, y, width, height, text, onTap) {
    ctx.fillStyle = '#e7b95a';
    ctx.strokeStyle = '#ffe4a0';
    this.roundRect(x, y, width, height, 8, true, true);
    ctx.fillStyle = '#1a1b1d';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + width / 2, y + 33);
    ctx.textAlign = 'left';
    this.buttons.push({ x, y, width, height, onTap });
  }

  // 以下是通用 UI 绘制辅助函数。
  drawPanel(x, y, width, height) {
    ctx.fillStyle = 'rgba(18,21,22,0.86)';
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    this.roundRect(x, y, width, height, 8, true, true);
  }

  drawEyebrow(text, x, y) {
    ctx.fillStyle = '#e7b95a';
    ctx.font = '14px Arial';
    ctx.fillText(text, x, y);
  }

  drawTitle(text, x, y) {
    ctx.fillStyle = '#fff9e8';
    ctx.font = 'bold 28px Arial';
    this.wrapText(text, x, y, W - 88, 34);
  }

  drawSmallText(text, x, y) {
    ctx.fillStyle = '#ded6c6';
    ctx.font = '14px Arial';
    ctx.fillText(text, x, y);
  }

  drawHiddenClue(x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,214,142,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,214,142,0.24)';
    ctx.stroke();
  }

  drawFoundClue(x, y, label) {
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#72d39a';
    ctx.fill();
    ctx.fillStyle = '#102019';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('√', x, y + 6);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#dff6e6';
    ctx.font = '13px Arial';
    ctx.fillText(label, x + 20, y + 5);
  }

  drawBottomNote(text) {
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(0, H - 74, W, 74);
    ctx.fillStyle = '#fff8df';
    ctx.font = '16px Arial';
    this.wrapText(text, 24, H - 42, W - 48, 22);
  }

  drawToast() {
    if (!this.message || Date.now() > this.messageUntil) return;

    ctx.fillStyle = 'rgba(9,11,12,0.88)';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    this.roundRect(18, H * 0.16, W - 36, 76, 8, true, true);
    ctx.fillStyle = '#fff8df';
    ctx.font = '15px Arial';
    this.wrapText(this.message, 34, H * 0.16 + 34, W - 68, 22);
  }

  // 按 stage 获取背景图；未加载成功时绘制渐变兜底。
  drawSceneImage(stage, x, y, width, height) {
    const img = this.sceneImages[stage];

    if (!img || !img.width || !img.height) {
      const g = ctx.createLinearGradient(0, y, 0, y + height);
      g.addColorStop(0, '#101923');
      g.addColorStop(0.55, '#2b3134');
      g.addColorStop(1, '#17191d');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, width, height);
      return;
    }

    this.drawImageCover(img, x, y, width, height);
  }

  // 将图片按 cover 方式裁切到目标矩形，避免拉伸变形。
  drawImageCover(img, x, y, width, height) {
    const scale = Math.max(width / img.width, height / img.height);
    const sw = width / scale;
    const sh = height / scale;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, width, height);
  }

  // 简单中文逐字换行，返回下一行的 y 坐标。
  wrapText(text, x, y, maxWidth, lineHeight) {
    const chars = Array.from(text);
    let line = '';
    let cursor = y;

    chars.forEach((char) => {
      const test = line + char;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cursor);
        line = char;
        cursor += lineHeight;
      } else {
        line = test;
      }
    });

    if (line) {
      ctx.fillText(line, x, cursor);
    }

    return cursor + lineHeight;
  }

  // 居中版逐字换行，用于卡片标题。
  wrapCenteredText(text, centerX, y, maxWidth, lineHeight) {
    const chars = Array.from(text);
    let line = '';
    let cursor = y;

    chars.forEach((char) => {
      const test = line + char;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, centerX, cursor);
        line = char;
        cursor += lineHeight;
      } else {
        line = test;
      }
    });

    if (line) {
      ctx.fillText(line, centerX, cursor);
    }

    return cursor + lineHeight;
  }

  // 绘制圆角矩形，统一处理填充和描边。
  roundRect(x, y, width, height, radius, fill, stroke) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  // 判断点击点是否落在按钮矩形内。
  hitRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
  }
}
