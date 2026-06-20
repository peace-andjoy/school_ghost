// 案件2：食堂深夜的幽灵厨师（中等）
export const case2 = {
  id: 'case2',
  title: '食堂深夜的幽灵厨师',
  difficulty: 2,
  searchLimit: 75,
  clueCount: 5,
  storyFlow: ['intro', 'searchA', 'bridge', 'searchB', 'preQuestion', 'question', 'truth', 'result'],
  scenes: {
    intro: {
      eyebrow: '案件 02',
      title: '深夜飘香',
      dialogue: [
        { speaker: '旁白', text: '凌晨一点，有人在论坛发帖：第二食堂飘出炒菜的香味。' },
        { speaker: '旁白', text: '但食堂十点就关门了，厨师早已下班。' },
        { speaker: '社长', text: '有同学说看到厨房的灯忽明忽暗，像是有人在里面走动。' },
        { speaker: '你', text: '半夜炒菜？该不会是闹鬼吧。' },
        { speaker: '社长', text: '鬼不需要炒菜。去看看是谁需要。' },
        { speaker: '旁白', text: '你推开食堂侧门，一股蛋炒饭的香味扑面而来。' }
      ],
      button: '进入食堂'
    },
    bridge: {
      eyebrow: '线索汇总',
      title: '厨房的秘密',
      dialogue: [
        { speaker: '你', text: '灶台上有新鲜的油渍，冰箱里少了几个鸡蛋和一把葱。' },
        { speaker: '旁白', text: '后厨的门锁没有被撬，但备用钥匙的位置不太对。' },
        { speaker: '社长', text: '食堂有几个出入口？' },
        { speaker: '你', text: '正门锁了，侧门能从里面推开，还有一个后厨通道。' },
        { speaker: '社长', text: '去看监控。重点关注后厨通道。' }
      ],
      button: '查看监控'
    },
    preQuestion: {
      eyebrow: '审问前',
      title: '三个嫌疑人',
      dialogue: [
        { speaker: '旁白', text: '监控显示三个人在深夜出现在食堂附近。' },
        { speaker: '食堂阿姨', text: '我下班就回宿舍了，钥匙一直在我口袋里。' },
        { speaker: '考研学生', text: '我只是路过买水，闻到香味也吓了一跳。' },
        { speaker: '美食社社长', text: '我承认我半夜来练过手艺，但我每次都收拾得很干净。' },
        { speaker: '社长', text: '"很干净"这个说法，通常意味着至少有一次不太干净。' }
      ],
      button: '开始审问'
    },
    truth: {
      eyebrow: '真相',
      title: '深夜美食研究所',
      dialogue: [
        { speaker: '你', text: '真相是美食社社长偷偷用食堂厨房练习参赛菜品。' },
        { speaker: '旁白', text: '他从食堂阿姨那里"借"了备用钥匙的模子。' },
        { speaker: '旁白', text: '每周来三次，从凌晨十二点练到两点。' },
        { speaker: '美食社社长', text: '比赛在即，宿舍厨房的火力根本不够！' },
        { speaker: '社长', text: '火力确实不够。但你的检讨书字数要够。' }
      ],
      button: '查看结算'
    },
    result: {
      eyebrow: '结案',
      title: '美食事故报告',
      dialogue: [
        { speaker: '旁白', text: '案件定性：非法入侵食堂与深夜违规用火。' },
        { speaker: '食堂阿姨', text: '我就说钥匙怎么总是不太顺手，原来被人配过。' },
        { speaker: '美食社社长', text: '那我的参赛蛋炒饭……' },
        { speaker: '社长', text: '蛋炒饭暂停。先赔食堂的鸡蛋和燃气费。' },
        { speaker: '旁白', text: '你在报告末尾写了一句：炒饭确实很香。社长让你删掉。' }
      ],
      button: '返回案件列表'
    }
  },
  searchScenes: {
    searchA: {
      eyebrow: '现场调查 1/2',
      title: '食堂后厨',
      next: 'bridge',
      hint: '找齐 5 个线索',
      clues: [
        { id: 'stove', label: '灶台油渍', x: 0.35, y: 0.42, r: 32, note: '灶台上有新鲜的油渍，还带着余温。' },
        { id: 'eggs', label: '鸡蛋壳', x: 0.72, y: 0.68, r: 30, note: '垃圾桶里有三个鸡蛋壳，不是食堂营业时间产生的。' },
        { id: 'apron', label: '围裙', x: 0.15, y: 0.55, r: 28, note: '围裙挂错了位置，上面有新的酱油渍。' },
        { id: 'key', label: '备用钥匙', x: 0.82, y: 0.38, r: 30, note: '备用钥匙挂在原位，但钥匙环上有新的磨痕。' },
        { id: 'seasoning', label: '调料瓶', x: 0.55, y: 0.75, r: 28, note: '几个调料瓶的盖子没拧紧，食堂阿姨不会这样。' }
      ]
    },
    searchB: {
      eyebrow: '现场调查 2/2',
      title: '食堂监控室',
      next: 'preQuestion',
      hint: '找齐 5 个线索',
      clues: [
        { id: 'footage', label: '监控录像', x: 0.28, y: 0.35, r: 34, note: '画面里有人戴着帽子从后厨通道进入。' },
        { id: 'receipt', label: '食材购买记录', x: 0.65, y: 0.45, r: 30, note: '附近超市的小票，购买时间是晚上11点。' },
        { id: 'schedule', label: '练习计划表', x: 0.78, y: 0.65, r: 28, note: '一张手写的"深夜特训时间表"，标注了每周三次。' },
        { id: 'photo', label: '参赛照片', x: 0.18, y: 0.72, r: 32, note: '美食比赛的报名表和往届获奖照片。' },
        { id: 'keyMold', label: '钥匙模子', x: 0.48, y: 0.58, r: 28, note: '关键证据：一块用肥皂刻的钥匙印模。' }
      ]
    }
  },
  suspectCards: [
    { name: '食堂阿姨', color: '#d68b78', desc: '掌握食堂全部钥匙' },
    { name: '考研学生', color: '#6aa7e8', desc: '深夜经常在食堂附近出没' },
    { name: '美食社社长', color: '#e7b95a', desc: '厨艺精湛，近期要参加比赛' }
  ],
  evidenceCards: [
    { name: '钥匙模子', type: 'key' },
    { name: '练习计划表', type: 'paper' },
    { name: '灶台油渍', type: 'stove' }
  ],
  correctAnswer: {
    suspect: '美食社社长',
    evidence: '钥匙模子'
  },
  images: {
    intro: '/images/case2/canteen_night.png',
    searchA: '/images/case2/kitchen.png',
    bridge: '/images/case2/kitchen_clue.png',
    searchB: '/images/case2/canteen_monitor.png',
    preQuestion: '/images/case2/suspects.png',
    question: '/images/case2/interrogation.png',
    truth: '/images/case2/truth.png',
    result: '/images/case2/result.png'
  }
};
