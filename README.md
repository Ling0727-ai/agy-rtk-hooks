# RTK Hooks for Antigravity

通过 Antigravity `PreToolUse` Hook 与 Skill，在执行常见终端命令时自动使用 `rtk` 包装，压缩冗长的命令输出并节省上下文 Token。

## 前置条件

- Node.js 22+
- `rtk` 已安装并位于 `PATH` 中

## 工作方式

- **PreToolUse Hook（`hooks.json` -> `hooks/rtk-hook.mjs`）**：监听 `run_command` 调用，对单行只读/构建/测试类命令（如 `git status`、`git diff`、`git log`、`cargo test`、`pytest`、`npm test` 等）调用 `rtk hook check`，命中时自动改写为对应的 `rtk` 包装命令。
- **安全边界**：链式命令、重定向命令及潜在破坏性命令不会被自动改写，仍完全遵循 Antigravity 原有权限确认策略。
- **失败放行**：若 `rtk` 不可用或执行超时，Hook 会静默退出，不阻塞正常命令执行。
