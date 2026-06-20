# 代码结构说明

本文档说明当前仓库中各目录、各文件的内容和功能。这个项目是一个基于微信小游戏原生 Canvas 的竖屏剧情调查 Demo。

## 当前运行链路

当前小游戏启动链路如下：

```text
game.js -> js/main.js -> js/render.js
                  |-> js/databus.js
                  |-> js/runtime/music.js
                  |-> js/data/story.js
                  |-> images/current/*.png
```

`js/main.js` 是当前真正的主控制器，负责剧情推进、触摸事件、找线索、审问选择、Canvas UI 绘制，以及场景图片加载。仓库里还保留了一些原模板模块，但它们没有进入当前主入口链路，下面会单独标注。

## 根目录文件

- `game.js`：微信小游戏入口文件。导入 `js/main.js` 中的 `Main` 类并实例化。
- `game.json`：小游戏运行配置。当前只配置了竖屏方向：`deviceOrientation: portrait`。
- `project.config.json`：微信开发者工具项目配置。声明项目类型、基础库版本、appid、编译设置和打包忽略规则。当前会忽略 `docs/`、`tools/` 和 `audio/suspense_bgm.wav`。
- `project.private.config.json`：本机开发者私有配置，通常和个人微信开发者工具环境有关。
- `.eslintrc.js`：ESLint 配置。启用了 ES2018、浏览器、Node 和微信小游戏全局变量，但没有启用严格规则集。
- `.gitignore`：忽略系统临时文件和 `node_modules/`。
- `README.md`：项目简介和玩法说明。当前检出版本里中文显示为乱码，可能是历史编码问题。
- `AGENTS.md`：贡献者说明文档。
- `git.exe.stackdump`：Git 进程崩溃转储文件，不属于小游戏运行内容。

## `js/`

- `js/main.js`：当前核心文件。创建全局 `DataBus` 和 `Music`，加载 `SCENE_IMAGES`，维护当前剧情阶段，处理 `wx.onTouchStart`，推进对白，检查线索点击，渲染剧情、搜索、审问和结算界面。当前大场景图通过 `wx.createImage()` 从 `images/current/*.png` 加载。
- `js/render.js`：创建全局 Canvas：`GameGlobal.canvas = wx.createCanvas()`，并根据设备屏幕设置 Canvas 尺寸，同时导出 `SCREEN_WIDTH` 和 `SCREEN_HEIGHT`。
- `js/databus.js`：全局状态管理类，采用单例模式。保存帧数、分数、游戏结束状态、子弹、敌人、动画和对象池。它主要来自原小游戏模板；当前主流程只实例化它，实际剧情玩法很少使用其中的模板状态。

## `js/data/`

- `js/data/story.js`：剧情和玩法数据文件。导出案件标题、搜索时间限制、剧情阶段顺序、剧情场景、搜索场景、嫌疑人卡片、证据卡片和正确答案。`js/main.js` 依赖这个文件驱动当前全部玩法流程。当前文件中的中文文本显示为乱码，但数据结构仍然是有效的。

## `js/runtime/`

- `js/runtime/music.js`：音频管理类，采用单例模式。创建背景音乐、射击音效和爆炸音效三个音频上下文。当前 `BGM_ENABLED = false`，所以背景音乐不会播放；`audio/bullet.mp3` 和 `audio/boom.mp3` 仍会被赋值，但当前剧情玩法没有调用 `playShoot()` 或 `playExplosion()`。
- `js/runtime/background.js`：简化后的渐变背景绘制类。当前没有被主入口链路引用。
- `js/runtime/gameinfo.js`：分数和游戏结束界面绘制类，继承 `TinyEmitter`。当前没有被主入口链路引用。

## `js/base/`

- `js/base/sprite.js`：通用图片精灵基类。内部使用 `wx.createImage()` 加载图片，提供 `render()` 和矩形碰撞检测。属于模板支持代码，当前剧情主流程没有引用。
- `js/base/animation.js`：帧动画类，继承 `Sprite`。可以加载多张帧图片并按定时器播放。属于模板支持代码，当前剧情主流程没有引用。
- `js/base/pool.js`：简单对象池，按字符串 key 管理可复用对象。`DataBus` 中持有一个 `Pool` 实例，可用于模板式对象复用。

## `js/player/`

- `js/player/index.js`：玩家占位类。当前实现为矩形玩家，并管理 `Bullet` 实例。没有被当前剧情主流程引用。
- `js/player/bullet.js`：子弹占位类。负责向上移动和绘制矩形子弹。没有被当前剧情主流程引用。

## `js/libs/`

- `js/libs/tinyemitter.js`：打包后的 TinyEmitter 事件库。`Sprite` 和 `GameInfo` 会使用它。

## `images/`

当前实际使用的图片都在 `images/current/` 下，由 `js/main.js` 的 `SCENE_IMAGES` 读取。

- `images/current/club_fair.png`：`prologue` 阶段，占位图，对应社团招新/开场场景。
- `images/current/case_file.png`：`caseSelect` 阶段，占位图，对应案件档案页。
- `images/current/library_entrance.png`：`intro` 阶段，占位图，对应深夜图书馆入口。
- `images/current/library_public_area.png`：`searchA` 阶段，占位图，对应图书馆公共区找线索。
- `images/current/library_speaker.png`：`bridge` 阶段，占位图，对应公共音箱/声音线索。
- `images/current/security_room.png`：`searchB` 阶段，占位图，对应监控室找线索。
- `images/current/suspects.png`：`preQuestion` 阶段，占位图，对应嫌疑人出现。
- `images/current/interrogation.png`：`question` 阶段，占位图，对应审问选择界面背景。
- `images/current/karaoke_booth.png`：`truth` 阶段，占位图，对应真相揭晓/K 歌系统。
- `images/current/report.png`：`result` 阶段，占位图，对应结案报告。

后续如果用图片生成模型产出正式美术图，只需要用同名 PNG 替换这些占位图。

## `audio/`

当前代码中涉及以下音频路径：

- `audio/bgm.mp3`：背景音乐路径，写在 `js/runtime/music.js` 中，但当前被 `BGM_ENABLED = false` 禁用。
- `audio/bullet.mp3`：射击音效路径，由 `Music` 初始化时赋值。
- `audio/boom.mp3`：爆炸音效路径，由 `Music` 初始化时赋值。
- `audio/suspense_bgm.wav`：由 `tools/generate-suspense-bgm.js` 生成的悬疑背景音乐文件。当前在 `project.config.json` 中被排除出小程序包。

## `docs/`

- `docs/requirements.md`：产品需求和玩法设计说明。当前中文显示为乱码。
- `docs/case-01-story.md`：案件 01 的剧情大纲和线索设计说明。当前中文显示为乱码。
- `docs/codebase-map.md`：本文档。

## `tools/`

- `tools/generate-suspense-bgm.js`：Node 工具脚本，用代码生成 WAV 音频文件并写入 `audio/suspense_bgm.wav`。运行命令是 `node tools/generate-suspense-bgm.js`。

## `output/`

- `output/imagegen/barca-real-top6-number-10-poster.prompt.txt`：图片生成提示词产物，和当前小游戏运行逻辑无关。

## 当前注意事项

- 当前仓库里没有 `js/npc/enemy.js`，虽然早期模板或历史讨论中可能提到过敌人模块。
- `js/main.js` 中仍保留了一些旧 Canvas 场景绘制辅助函数，但在引入场景图片后，部分函数已经不在主绘制路径上。例如 `drawSceneProps()` 现在先绘制阶段图片并立即 `return`。
- 当前小游戏仍然用 Canvas 绘制 UI、对白、线索标记、嫌疑人卡片、证据卡片和按钮；只有大场景/背景图切换到了图片文件。
- 多个 Markdown 和源码注释文件中的中文出现乱码，后续如果要继续维护剧情文本，建议先统一确认并修复文件编码。
