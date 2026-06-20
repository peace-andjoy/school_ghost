// 案件3：宿舍楼顶的神秘脚步声（中等偏难）
export const case3 = {
  id: 'case3',
  title: '宿舍楼顶的神秘脚步声',
  difficulty: 3,
  searchLimit: 60,
  clueCount: 6,
  storyFlow: ['intro', 'searchA', 'bridge', 'searchB', 'preQuestion', 'question', 'truth', 'result'],
  scenes: {
    intro: {
      eyebrow: '案件 03',
      title: '天花板上的脚步',
      dialogue: [
        { speaker: '旁白', text: '连续三天，6号宿舍楼顶层的同学都在反映同一件事。' },
        { speaker: '旁白', text: '每到凌晨两点，天花板上就会传来规律的脚步声。' },
        { speaker: '室友A', text: '咚、咚、咚，从东边走到西边，然后停下来。十分钟后又从西边走回来。' },
        { speaker: '你', text: '楼顶不是锁着的吗？有人能上去？' },
        { speaker: '社长', text: '宿管说楼顶的门确实是锁着的。但脚步声是真的。去现场看看。' },
        { speaker: '旁白', text: '你爬到了六楼，站在通往天台的铁门前。' }
      ],
      button: '检查天台'
    },
    bridge: {
      eyebrow: '线索汇总',
      title: '不只是脚步',
      dialogue: [
        { speaker: '你', text: '天台上没有生活痕迹，但地面有规律的磨痕。' },
        { speaker: '旁白', text: '磨痕是直线，从东墙延伸到西墙，像是有重物来回拖动。' },
        { speaker: '社长', text: '什么东西会在固定时间来回移动？' },
        { speaker: '你', text: '天台东侧有个信号塔的基座，西侧有排水设备。' },
        { speaker: '社长', text: '去物业办公室查最近的维修记录和设备安装记录。' }
      ],
      button: '前往物业办公室'
    },
    preQuestion: {
      eyebrow: '审问前',
      title: '可疑人物',
      dialogue: [
        { speaker: '旁白', text: '调查发现三个与天台有关联的人。' },
        { speaker: '宿管大叔', text: '天台的钥匙只有我和物业各一把，我的一直在抽屉里。' },
        { speaker: '天文社成员', text: '我上周确实去天台观测过星星，但我用的是宿管的钥匙，而且是晚上九点。' },
        { speaker: '通信维修工', text: '我最近在维修天台的信号设备，装了一个自动校准装置。' },
        { speaker: '社长', text: '"自动校准"三个字值得追问。' }
      ],
      button: '开始审问'
    },
    truth: {
      eyebrow: '真相',
      title: '信号塔的午夜散步',
      dialogue: [
        { speaker: '你', text: '脚步声的真相是信号设备的自动校准装置。' },
        { speaker: '旁白', text: '维修工安装了一个可移动的信号校准器，设定凌晨两点自动运行。' },
        { speaker: '旁白', text: '校准器沿导轨从东移到西，再移回来，产生了规律的"脚步声"。' },
        { speaker: '通信维修工', text: '我设在凌晨是因为那时候信号干扰最小啊！' },
        { speaker: '社长', text: '信号干扰小了，但对楼下同学的睡眠干扰大了。' }
      ],
      button: '查看结算'
    },
    result: {
      eyebrow: '结案',
      title: '天台谜案解决',
      dialogue: [
        { speaker: '旁白', text: '案件定性：设备安装未通知住户。' },
        { speaker: '通信维修工', text: '我会把校准时间改到白天，再加个减震垫。' },
        { speaker: '宿管大叔', text: '以后天台施工必须报备给我。' },
        { speaker: '天文社成员', text: '那我以后能申请天台观测时间吗？' },
        { speaker: '社长', text: '可以，但要填三张表。调查社的报告标题这次写得还行。' }
      ],
      button: '返回案件列表'
    }
  },
  searchScenes: {
    searchA: {
      eyebrow: '现场调查 1/2',
      title: '宿舍楼天台',
      next: 'bridge',
      hint: '找齐 6 个线索',
      clues: [
        { id: 'track', label: '地面磨痕', x: 0.4, y: 0.6, r: 30, note: '地面有两条平行的磨痕，像导轨的痕迹。' },
        { id: 'antenna', label: '信号设备', x: 0.75, y: 0.3, r: 32, note: '信号塔基座旁边多了一个新安装的装置。' },
        { id: 'cable', label: '电缆线', x: 0.2, y: 0.45, r: 28, note: '新铺设的电缆连接着信号塔和一个控制箱。' },
        { id: 'lock', label: '门锁痕迹', x: 0.12, y: 0.72, r: 26, note: '锁上有新的钥匙划痕，说明最近有人频繁开门。' },
        { id: 'toolbox', label: '工具箱', x: 0.6, y: 0.78, r: 30, note: '角落有一个维修工具箱，上面标着通信公司的标志。' },
        { id: 'schedule', label: '维修单', x: 0.85, y: 0.55, r: 28, note: '一张皱巴巴的维修工单，日期是上周。' }
      ]
    },
    searchB: {
      eyebrow: '现场调查 2/2',
      title: '物业办公室',
      next: 'preQuestion',
      hint: '找齐 6 个线索',
      clues: [
        { id: 'contract', label: '维修合同', x: 0.3, y: 0.38, r: 32, note: '通信公司与学校签的设备维护合同，包含天台施工。' },
        { id: 'keyLog', label: '钥匙借用记录', x: 0.7, y: 0.42, r: 30, note: '维修工借过三次天台钥匙，但只归还了记录两次。' },
        { id: 'complaint', label: '投诉记录', x: 0.15, y: 0.65, r: 28, note: '三份来自顶层住户的噪音投诉，时间都是凌晨。' },
        { id: 'blueprint', label: '设备图纸', x: 0.55, y: 0.72, r: 34, note: '关键证据：自动校准器的安装图纸，标注了导轨路径。' },
        { id: 'timer', label: '定时器设置', x: 0.82, y: 0.68, r: 28, note: '设备运行日志显示自动启动时间设定为凌晨2:00。' },
        { id: 'notice', label: '施工通知', x: 0.45, y: 0.5, r: 26, note: '通知写好了但没发出去，备注栏写着"忘了"。' }
      ]
    }
  },
  suspectCards: [
    { name: '宿管大叔', color: '#8398a7', desc: '掌握天台唯一钥匙' },
    { name: '天文社成员', color: '#6aa7e8', desc: '经常申请上天台' },
    { name: '通信维修工', color: '#e7b95a', desc: '最近频繁出入天台' }
  ],
  evidenceCards: [
    { name: '设备图纸', type: 'paper' },
    { name: '钥匙借用记录', type: 'key' },
    { name: '投诉记录', type: 'complaint' }
  ],
  correctAnswer: {
    suspect: '通信维修工',
    evidence: '设备图纸'
  },
  images: {
    intro: '/images/case3/dorm_night.png',
    searchA: '/images/case3/rooftop.png',
    bridge: '/images/case3/rooftop_clue.png',
    searchB: '/images/case3/property_office.png',
    preQuestion: '/images/case3/suspects.png',
    question: '/images/case3/interrogation.png',
    truth: '/images/case3/truth.png',
    result: '/images/case3/result.png'
  }
};
