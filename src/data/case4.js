// 案件4：教学楼消失的黑板字（较难）
export const case4 = {
  id: 'case4',
  title: '教学楼消失的黑板字',
  difficulty: 4,
  searchLimit: 50,
  clueCount: 6,
  storyFlow: ['intro', 'searchA', 'bridge', 'searchB', 'preQuestion', 'question', 'truth', 'result'],
  scenes: {
    intro: {
      eyebrow: '案件 04',
      title: '会消失的板书',
      dialogue: [
        { speaker: '旁白', text: '数学系的李教授快要崩溃了。' },
        { speaker: '旁白', text: '连续一周，他前一天写好的板书，第二天上课时就会神秘消失。' },
        { speaker: '李教授', text: '我的证明过程写了整整三面黑板！第二天全没了！' },
        { speaker: '你', text: '会不会是保洁阿姨擦掉的？' },
        { speaker: '社长', text: '保洁阿姨说她没擦过那间教室。而且"消失"的方式很奇怪——不是被擦掉，是像褪色一样慢慢没了。' },
        { speaker: '旁白', text: '你走进A栋305教室，黑板上隐约还能看到一些痕迹。' }
      ],
      button: '调查教室'
    },
    bridge: {
      eyebrow: '线索汇总',
      title: '粉笔的秘密',
      dialogue: [
        { speaker: '你', text: '黑板表面有一层异常的光泽，像是被涂了什么东西。' },
        { speaker: '旁白', text: '讲台上的粉笔盒里混着两种不同的粉笔。' },
        { speaker: '社长', text: '一种是普通粉笔，另一种呢？' },
        { speaker: '你', text: '另一种手感更滑，写上去颜色偏淡，而且——闻起来有一股化学药品的味道。' },
        { speaker: '社长', text: '去化学实验室查一下，有没有人最近领取过特殊材料。' }
      ],
      button: '前往实验室'
    },
    preQuestion: {
      eyebrow: '审问前',
      title: '实验室的线索',
      dialogue: [
        { speaker: '旁白', text: '三个人与这间教室有密切关系。' },
        { speaker: '保洁阿姨', text: '我真的没擦过305！那间教室的黑板我一直觉得怪怪的。' },
        { speaker: '化学系学生', text: '我确实从实验室借过材料，但那是做毕业设计用的。' },
        { speaker: '隔壁班班长', text: '我们班和数学系共用这间教室，我只是正常使用黑板。' },
        { speaker: '社长', text: '"正常使用"需要验证。尤其是那些看起来不太正常的粉笔。' }
      ],
      button: '开始审问'
    },
    truth: {
      eyebrow: '真相',
      title: '可消失墨水的升级版',
      dialogue: [
        { speaker: '你', text: '真相是化学系学生制作了一种"时效粉笔"。' },
        { speaker: '旁白', text: '他在做一个关于可逆化学反应的毕业设计。' },
        { speaker: '旁白', text: '这种粉笔写出的字会在12-24小时内自动褪色消失。' },
        { speaker: '旁白', text: '他把实验品混进了教室的粉笔盒里做"实地测试"。' },
        { speaker: '化学系学生', text: '我的论文题目是《基于可逆显色反应的新型书写材料》，需要真实环境数据！' },
        { speaker: '社长', text: '恭喜你，现在你的论文需要加一章《实验伦理与知情同意》。' }
      ],
      button: '查看结算'
    },
    result: {
      eyebrow: '结案',
      title: '粉笔迷案终结',
      dialogue: [
        { speaker: '旁白', text: '案件定性：未经授权的人体实验——不对，是未经授权的教学场所实验。' },
        { speaker: '李教授', text: '我的证明过程……你知道重新推导一遍要花多少时间吗？' },
        { speaker: '化学系学生', text: '教授，要不我帮您把板书用普通粉笔重写一遍？' },
        { speaker: '社长', text: '写完之后，再写一份三千字的道歉信。用普通笔。确保不会消失。' },
        { speaker: '旁白', text: '调查社把这个案件评级为"最具科研精神的校园事故"。' }
      ],
      button: '返回案件列表'
    }
  },
  searchScenes: {
    searchA: {
      eyebrow: '现场调查 1/2',
      title: 'A栋305教室',
      next: 'bridge',
      hint: '找齐 6 个线索',
      clues: [
        { id: 'board', label: '黑板痕迹', x: 0.45, y: 0.32, r: 34, note: '黑板表面有异常光泽，像涂了一层透明物质。' },
        { id: 'chalk', label: '异常粉笔', x: 0.22, y: 0.55, r: 28, note: '粉笔盒里有两种粉笔，其中一种手感偏滑。' },
        { id: 'dust', label: '粉笔灰', x: 0.7, y: 0.7, r: 26, note: '地上的粉笔灰颜色不均匀，有些偏黄偏绿。' },
        { id: 'photo', label: '手机照片', x: 0.8, y: 0.4, r: 30, note: '学生拍的板书照片，对比现在黑板——字确实消失了。' },
        { id: 'smell', label: '化学气味', x: 0.35, y: 0.75, r: 28, note: '讲台附近有一股淡淡的化学药品味。' },
        { id: 'wrapper', label: '包装纸', x: 0.58, y: 0.48, r: 26, note: '讲台抽屉里有一张被撕掉标签的包装纸。' }
      ]
    },
    searchB: {
      eyebrow: '现场调查 2/2',
      title: '化学实验室',
      next: 'preQuestion',
      hint: '找齐 6 个线索',
      clues: [
        { id: 'log', label: '材料领取记录', x: 0.25, y: 0.4, r: 32, note: '有人领取了氯化钴、硅酸钠和几种显色剂。' },
        { id: 'formula', label: '实验配方', x: 0.68, y: 0.35, r: 30, note: '关键证据：笔记本上写着"时效粉笔配方v3"。' },
        { id: 'sample', label: '粉笔样品', x: 0.5, y: 0.65, r: 32, note: '试管架上有几根半成品粉笔，颜色和305教室的一样。' },
        { id: 'thesis', label: '论文草稿', x: 0.82, y: 0.58, r: 28, note: '毕业设计论文草稿，题目涉及"可逆显色"。' },
        { id: 'timer', label: '实验计时表', x: 0.15, y: 0.7, r: 26, note: '记录着不同配方的"消失时间"：12h、18h、24h。' },
        { id: 'compare', label: '对照组照片', x: 0.4, y: 0.5, r: 28, note: '黑板消失前后的对照照片，标注了具体消失时间。' }
      ]
    }
  },
  suspectCards: [
    { name: '保洁阿姨', color: '#80b779', desc: '每天都会经过305教室' },
    { name: '化学系学生', color: '#c982ce', desc: '经常出入实验室' },
    { name: '隔壁班班长', color: '#6aa7e8', desc: '下午使用同一间教室' }
  ],
  evidenceCards: [
    { name: '实验配方', type: 'formula' },
    { name: '材料领取记录', type: 'paper' },
    { name: '手机照片', type: 'photo' }
  ],
  correctAnswer: {
    suspect: '化学系学生',
    evidence: '实验配方'
  },
  images: {
    intro: '/images/case4/classroom_night.png',
    searchA: '/images/case4/classroom.png',
    bridge: '/images/case4/chalk_clue.png',
    searchB: '/images/case4/lab.png',
    preQuestion: '/images/case4/suspects.png',
    question: '/images/case4/interrogation.png',
    truth: '/images/case4/truth.png',
    result: '/images/case4/result.png'
  }
};
