---
name: rtk-hooks
description: Use RTK to reduce verbose shell output and diagnose RTK hook guidance in Antigravity.
---

# RTK Hooks

Use installed RTK wrappers for supported shell commands, such as `rtk git status` or `rtk cargo test`. Use `rtk proxy` for commands without a specialized wrapper. Preserve quoting, working directory, and command semantics.

This plugin supplies an Antigravity `PreToolUse` hook (`hooks.json` -> `hooks/rtk-hook.mjs`) on `run_command` that checks `rtk hook check` and automatically rewrites safe, single-line read/build/test commands (e.g. `git status` -> `rtk git status`) when RTK provides a wrapper. Destructive or chained commands are left untouched so Antigravity's normal permission policy applies. If `rtk` is unavailable on `PATH`, the hook exits cleanly and lets the command proceed.
