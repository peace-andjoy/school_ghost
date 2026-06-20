// 案件1：图书馆深夜的神秘歌声（简单）
export const case1 = {
  id: 'case1',
  title: '图书馆深夜的神秘歌声',
  difficulty: 1,
  searchLimit: 90,
  clueCount: 5,
  storyFlow: ['prologue', 'caseSelect', 'intro', 'searchA', 'bridge', 'searchB', 'preQuestion', 'question', 'truth', 'result'],
  scenes: {
    prologue: {
      eyebrow: '入社说明',
      title: '百团大战',
      dialogue: [
        { speaker: '旁白', text: '开学一个月后，学校的"百团大战"开始了。' },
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
      title: '图书馆深夜的神秘歌声',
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
      dialogue: [
        { speaker: '旁白', text: '监控回放里，三个人先后接近过三楼。' },
        { speaker: '管理员', text: '我只是巡查，三楼最近设备老出问题。' },
        { speaker: '复习学生', text: '我在背公式，听见歌声以后就什么都背不进去了。' },
        { speaker: '戴耳机同学', text: '我确实进过朗读亭，但只是试一下系统。' },
        { speaker: '社长', text: '"试一下"通常是事故报告里最常见的开头。' }
      ],
      button: '开始审问'
    },
    truth: {
      eyebrow: '真相',
      title: '朗读亭 K 歌事故',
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
      dialogue: [
        { speaker: '旁白', text: '案件定性：朗读亭非法改装与深夜扰民。' },
        { speaker: '管理员', text: '我会给朗读亭加锁，也会重新检查音箱权限。' },
        { speaker: '戴耳机同学', text: '那我的沉浸式练歌空间项目……' },
        { speaker: '社长', text: '沉浸式暂停。先把系统恢复原样。' },
        { speaker: '旁白', text: '这是你加入调查社后的第一份结案记录。' }
      ],
      button: '返回案件列表'
    }
  },
  searchScenes: {
    searchA: {
      eyebrow: '现场调查 1/2',
      title: '图书馆公共区域',
      next: 'bridge',
      hint: '找齐 5 个线索',
      clues: [
        { id: 'earbud', label: '蓝牙耳机', x: 0.18, y: 0.64, r: 30, note: '耳机指示灯还在闪，像刚断开连接。' },
        { id: 'borrow', label: '借阅记录', x: 0.73, y: 0.36, r: 32, note: '深夜没有新增借阅，排除普通访客。' },
        { id: 'speaker', label: '公共音箱', x: 0.42, y: 0.77, r: 32, note: '音箱通电正常，但没有深夜播放记录。' },
        { id: 'keys', label: '管理员钥匙', x: 0.82, y: 0.63, r: 28, note: '钥匙在服务台，没有被临时取走。' },
        { id: 'wireless', label: '无线接收器', x: 0.29, y: 0.45, r: 30, note: '接收器有连接痕迹，但源头不在公共音箱。' }
      ]
    },
    searchB: {
      eyebrow: '现场调查 2/2',
      title: '图书馆监控室',
      next: 'preQuestion',
      hint: '找齐 5 个线索',
      clues: [
        { id: 'replay', label: '监控回放', x: 0.24, y: 0.36, r: 34, note: '画面角落里，有人钻进了朗读亭。' },
        { id: 'kSongSystem', label: 'K歌系统界面', x: 0.68, y: 0.59, r: 36, note: '关键证据：朗读亭界面被换成了K歌系统。' },
        { id: 'install', label: '改装记录', x: 0.78, y: 0.32, r: 30, note: '记录里写着：朗读模块备份，K歌模块替换成功。' },
        { id: 'loop', label: '音频循环设置', x: 0.39, y: 0.67, r: 32, note: '循环间隔解释了歌声为什么忽然出现。' },
        { id: 'mic', label: '备用麦克风', x: 0.18, y: 0.75, r: 28, note: '麦克风上贴着一张手写标签：今晚练到高音。' }
      ]
    }
  },
  suspectCards: [
    { name: '图书馆管理员', color: '#8398a7', desc: '表情严肃，掌握设备权限' },
    { name: '熬夜复习学生', color: '#80b779', desc: '黑眼圈很重，被歌声吓到' },
    { name: '神秘戴耳机同学', color: '#c982ce', desc: '行为可疑，曾进过朗读亭' }
  ],
  evidenceCards: [
    { name: '公共音箱记录', type: 'speaker' },
    { name: 'K歌系统界面', type: 'screen' },
    { name: '借阅记录', type: 'paper' }
  ],
  correctAnswer: {
    suspect: '神秘戴耳机同学',
    evidence: 'K歌系统界面'
  },
  images: {
    prologue: '/images/case1/club_fair.png',
    caseSelect: '/images/case1/case_file.png',
    intro: '/images/case1/library_entrance.png',
    searchA: '/images/case1/library_public_area.png',
    bridge: '/images/case1/library_speaker.png',
    searchB: '/images/case1/security_room.png',
    preQuestion: '/images/case1/suspects.png',
    question: '/images/case1/interrogation.png',
    truth: '/images/case1/karaoke_booth.png',
    result: '/images/case1/report.png'
  }
};
