export const CASE_TITLE = '图书馆深夜的神秘歌声';
export const SEARCH_LIMIT = 90;

// 想手动调整剧情顺序，就改这个数组里各阶段名字的排列。
// 可用阶段：prologue、title、caseSelect、intro、searchA、bridge、searchB、preQuestion、question、truth、result
export const STORY_FLOW = [
  'prologue',
  'caseSelect',
  'intro',
  'searchA',
  'bridge',
  'searchB',
  'preQuestion',
  'question',
  'truth',
  'result'
];

export const scenes = {
  prologue: {
    eyebrow: '入社说明',
    title: '百团大战',
    body: [
      '新生开学一个月后，学校的“百团大战”社团招新开始了。',
      '你在人群里看到一张“校园怪谈调查社”的海报。',
      '这个名字有点奇怪，却让你停下了脚步。',
      '你决定过去看看。'
    ],
    dialogue: [
      { speaker: '旁白', text: '开学一个月后，学校的“百团大战”开始了。' },
      { speaker: '旁白', text: '操场上全是帐篷和传单，广播里一遍遍报着社团名字。' },
      { speaker: '旁白', text: '你本来只是路过，却在角落看见一张有点旧的海报。' },
      { speaker: '你', text: '校园怪谈调查社……这名字听起来不像正经社团。' },
      { speaker: '旁白', text: '海报下面写着：招新中，胆量不限，能写报告优先。' },
      { speaker: '旁白', text: '你犹豫了一会儿，还是走向了那张桌子。' }
    ],
    button: '查看第一起案件'
  },
  caseSelect: {
    eyebrow: '案件档案 01',
    title: CASE_TITLE,
    body: [
      '地点：校图书馆三楼公共区',
      '时间：23:58',
      '异常：无人画面中反复出现歌声'
    ],
    dialogue: [
      { speaker: '档案', text: '案件 01：图书馆深夜的神秘歌声。' },
      { speaker: '档案', text: '地点：校图书馆三楼。时间：23:58。' },
      { speaker: '社长', text: '值班同学说，歌声是从三楼公共区传出来的。' },
      { speaker: '你', text: '三楼这个时间不是已经闭馆了吗？' },
      { speaker: '社长', text: '所以才需要你去看一眼。别急着害怕，先记线索。' }
    ],
    button: '接受案件'
  },
  intro: {
    eyebrow: '开场',
    title: '深夜来电',
    body: [
      '社团群突然弹出求助消息：图书馆三楼传来歌声。',
      '社长把任务交给刚入社的你，并要求你保持冷静。',
      '你赶到图书馆，大厅的灯只亮了一半。',
      '空气里有一种严肃得过头的紧张感。'
    ],
    dialogue: [
      { speaker: '旁白', text: '夜里 11 点 58 分，你站在图书馆门口。' },
      { speaker: '旁白', text: '自动门慢慢打开，大厅只剩几盏灯还亮着。' },
      { speaker: '你', text: '这里白天明明很普通，晚上怎么像换了个地方。' },
      { speaker: '社长', text: '先查公共区。越像怪谈，越要从普通设备开始看。' },
      { speaker: '旁白', text: '你打开手机记录，走向三楼。' }
    ],
    button: '进入现场'
  },
  bridge: {
    eyebrow: '线索汇总',
    title: '声音没有消失',
    body: [
      '公共音箱没有播放记录，蓝牙耳机却还亮着微弱指示灯。',
      '值班学生说，歌声不是一直响，而是隔几分钟突然出现。',
      '这不像广播故障，更像有人把声音藏在了另一个设备里。',
      '社长在电话里沉默片刻，只说了一句：去监控室。'
    ],
    dialogue: [
      { speaker: '你', text: '公共音箱没有播放记录，接收器却有连接痕迹。' },
      { speaker: '值班学生', text: '歌声不是一直响，是突然出来一句，又没了。' },
      { speaker: '社长', text: '那就不像普通广播。去监控室，看声音出现前谁进过三楼。' },
      { speaker: '旁白', text: '你把线索拍下来，推开了监控室的门。' }
    ],
    button: '前往监控室'
  },
  preQuestion: {
    eyebrow: '审问前',
    title: '嫌疑人出现',
    body: [
      '监控显示，歌声出现前后有三个人接近过三楼。',
      '管理员说自己只是例行巡查。',
      '熬夜复习的学生表示自己被吓到公式都背串了。',
      '戴耳机的同学承认改过朗读亭系统，但坚称只是“测试校园新娱乐方式”。'
    ],
    dialogue: [
      { speaker: '旁白', text: '监控回放里，三个人先后接近过三楼。' },
      { speaker: '管理员', text: '我只是巡查，三楼最近设备老出问题。' },
      { speaker: '复习学生', text: '我在背公式，听见歌声以后就什么都背不进去了。' },
      { speaker: '戴耳机同学', text: '我确实进过朗读亭，但只是试一下系统。' },
      { speaker: '社长', text: '“试一下”通常是事故报告里最常见的开头。' }
    ],
    button: '开始审问'
  },
  truth: {
    eyebrow: '真相',
    title: '朗读亭 K 歌事故',
    body: [
      '所谓深夜歌声，并不是幽灵，也不是隐藏歌手。',
      '有人嫌朗读亭只能朗读太无聊，偷偷把里面的系统换成了 K 歌系统。',
      '他半夜钻进去唱歌，又把音频输出接到了遗留的蓝牙设备上。',
      '声音忽远忽近，听起来像从书架深处飘出来。',
      '最离谱的是，他说自己只是想测试“图书馆沉浸式练歌房”的市场潜力。'
    ],
    dialogue: [
      { speaker: '你', text: '真相不是幽灵，是朗读亭被改成了 K 歌房。' },
      { speaker: '旁白', text: '有人把朗读亭的系统换成了 K 歌界面。' },
      { speaker: '旁白', text: '音频又连到了遗留的蓝牙设备上，声音才会忽远忽近。' },
      { speaker: '戴耳机同学', text: '我只是想看看朗读亭能不能有更多用途。' },
      { speaker: '社长', text: '有。现在它的用途是写检讨。' }
    ],
    button: '查看结算'
  },
  result: {
    eyebrow: '结案',
    title: '调查完成',
    body: [
      '案件定性：朗读亭非法改装与深夜扰民。',
      '管理员认真道歉，表示以后会给朗读亭加锁，还会检查音箱权限。',
      '当事同学被要求恢复系统，并写一份不少于三千字的《我为什么不能在图书馆开演唱会》。',
      '社长评价：第一次出任务完成得不错，就是报告标题不要写《麦霸的诞生》。'
    ],
    dialogue: [
      { speaker: '旁白', text: '案件定性：朗读亭非法改装与深夜扰民。' },
      { speaker: '管理员', text: '我会给朗读亭加锁，也会重新检查音箱权限。' },
      { speaker: '戴耳机同学', text: '那我的沉浸式练歌空间项目……' },
      { speaker: '社长', text: '沉浸式暂停。先把系统恢复原样。' },
      { speaker: '旁白', text: '这是你加入调查社后的第一份结案记录。' }
    ],
    button: '重新调查'
  }
};

export const searchScenes = {
  searchA: {
    eyebrow: '现场调查 1/2',
    title: '图书馆公共区域',
    next: 'bridge',
    hint: '找齐 5 个线索',
    clues: [
      { id: 'earbud', label: '蓝牙耳机', x: 0.18, y: 0.64, r: 28, note: '耳机指示灯还在闪，像刚断开连接。' },
      { id: 'borrow', label: '借阅记录', x: 0.73, y: 0.36, r: 30, note: '深夜没有新增借阅，排除普通访客。' },
      { id: 'speaker', label: '公共音箱', x: 0.42, y: 0.77, r: 30, note: '音箱通电正常，但没有深夜播放记录。' },
      { id: 'keys', label: '管理员钥匙', x: 0.82, y: 0.63, r: 26, note: '钥匙在服务台，没有被临时取走。' },
      { id: 'wireless', label: '无线接收器', x: 0.29, y: 0.45, r: 28, note: '接收器有连接痕迹，但源头不在公共音箱。' }
    ]
  },
  searchB: {
    eyebrow: '现场调查 2/2',
    title: '图书馆监控室',
    next: 'preQuestion',
    hint: '找齐 5 个线索',
    clues: [
      { id: 'replay', label: '监控回放', x: 0.24, y: 0.36, r: 32, note: '画面角落里，有人钻进了朗读亭。' },
      { id: 'kSongSystem', label: 'K 歌系统界面', x: 0.68, y: 0.59, r: 34, note: '关键证据：朗读亭界面被换成了 K 歌系统。' },
      { id: 'install', label: '改装记录', x: 0.78, y: 0.32, r: 28, note: '记录里写着：朗读模块备份，K 歌模块替换成功。' },
      { id: 'loop', label: '音频循环设置', x: 0.39, y: 0.67, r: 30, note: '循环间隔解释了歌声为什么忽然出现。' },
      { id: 'mic', label: '备用麦克风', x: 0.18, y: 0.75, r: 26, note: '麦克风上贴着一张手写标签：今晚练到高音。' }
    ]
  }
};

export const suspectCards = [
  { name: '图书馆管理员', color: '#8398a7', prop: '钥匙' },
  { name: '熬夜复习的学生', color: '#80b779', prop: '书包' },
  { name: '神秘戴耳机同学', color: '#c982ce', prop: '耳机' }
];

export const evidenceCards = [
  { name: '公共音箱记录', type: 'speaker' },
  { name: 'K 歌系统界面', type: 'screen' },
  { name: '借阅记录', type: 'paper' }
];

export const correctAnswer = {
  suspect: '神秘戴耳机同学',
  evidence: 'K 歌系统界面'
};
