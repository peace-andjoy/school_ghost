<!-- GO2RUN-LANG-LOCK:START — auto-generated, do not edit -->
# Language Lock

此文件由 Go2Run 维护，刻意保持很短；完整 runtime system prompt 仍会单独注入。

给所有读取 `AGENTS.md` 的 agent：所有面向用户的自然语言输出必须使用简体中文，不要切换成英文，也不要中英混写。范围包括工具 description、AskUserQuestion 问题和选项、简短方案、设计方向说明、状态/进度、阶段切换、状态/错误说明、最终交付说明、界面文案、示例/seed 数据文案、README/docs 文案。内部 thinking 可用任意语言。代码标识符、文件路径、包名、技术 API 名称和用户原文引用不受限制。
<!-- GO2RUN-LANG-LOCK:END -->

# Repository Guidelines

## Project Structure & Module Organization

This repository is a native WeChat mini game demo using JavaScript and Canvas. Entry files live at the root: `game.js`, `game.json`, and `project.config.json`. Game source is under `js/`: `main.js` drives the scene loop, `data/story.js` contains case content, `runtime/` contains platform services, and `base/`, `player/`, and `npc/` contain reusable game objects. Visual assets are in `images/`; audio files are in `audio/`. Design notes are in `docs/`, utility scripts in `tools/`, and generated artifacts in `output/`.

## Build, Test, and Development Commands

There is no package manifest or bundled build pipeline. Open the repository root in WeChat Developer Tools as a mini game project.

- `node tools/generate-suspense-bgm.js`: regenerates `audio/suspense_bgm.wav`.
- Use WeChat Developer Tools preview/upload for device testing.

Avoid committing local IDE caches or temporary generated files.

## Coding Style & Naming Conventions

Use ES modules for game code (`import`/`export`) and CommonJS only for Node utility scripts. Follow the existing style: two-space indentation, semicolons, single quotes, `camelCase` for functions and variables, and `PascalCase` for classes such as `DataBus`. Keep stage identifiers and story keys as short string constants in `js/data/story.js`. Canvas helpers should be named by what they render, for example `drawQuestionScene()`.

ESLint is configured in `.eslintrc.js` for ES2018, browser, Node, and WeChat globals. No strict rule set is enabled, so match nearby code.

## Testing Guidelines

No automated test framework is configured. Validate changes manually in WeChat Developer Tools, especially portrait layout, touch targets, scene transitions, clue collection, answer selection, and audio playback. For content changes, walk through the full story flow. For asset changes, verify packaged resources are not excluded by `project.config.json` `packOptions.ignore`.

## Commit & Pull Request Guidelines

The history only contains `Initial Commit`, so there is no established convention. Use concise imperative subjects such as `Add case clue data` or `Fix question scene layout`. Pull requests should include a summary, manual test notes, linked issues when applicable, and screenshots or recordings for visual changes.

## Security & Configuration Tips

Do not commit private app IDs, credentials, or machine-specific settings beyond existing project configuration. For large generated media, document the tool or prompt used to recreate it when practical.
