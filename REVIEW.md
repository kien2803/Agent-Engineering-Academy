# Code Review — Issue Tracker

Date: 2026-12-19 · Scope: full codebase · Verified: 69 tests + `tsc -b` + `vite build` pass.
Engine bugs were reproduced against `VirtualShell` directly.

## Bugs

- [x] **DebugSim: displayed score ≠ recorded score**
  Fixed: score computed once in `pickFix`, stored in `finalScore` state, used
  for both `completeLab` and the display.

- [x] **`mv`/`cp` silently delete/misplace files**
  `src/engine/cli.ts` — guards added: `src === target` errors "same file";
  moving/copying a dir into its own subtree errors. Regression tests cover
  `mv a a`, `mv a a/b`, `cp -r a a/b`.

- [x] **`;`, `&&`, `||`, `2>&1` silently misbehave**
  Tokenizer now returns a clear syntax error for unquoted `;`, `&`, `` ` `` —
  this also catches `2>&1` (`&` token) and `&&`. `||` already errored via the
  empty-pipeline-segment check. Verified: `echo hi > f 2>&1` no longer creates
  a stray `&1` file.

- [x] **Module gating bypassable via direct URL**
  `LessonPage` checks `isLessonUnlocked` and shows a locked callout; `Quiz`
  gained a `canRecord` prop — locked lessons are readable but quiz results
  are not recorded, matching lab behavior.

## Smaller issues

- [~] **i18n UI chrome** — done for interactive surfaces: `Quiz`, `CliLab`,
  `DebugSim`, `PythonLab`, `LabRunnerPage`, `LessonPage` (incl. locked
  callouts and mastery pill), and `weakAreas` reasons (takes a `lang` param,
  wired from `Dashboard`).
  Remaining VI-only: page chrome in `Dashboard`, `LearningPath`,
  `ModulePage`, `LabPage`, `ProgressPage`, `KnowledgePage`, `SimRunner`,
  `TutorPanel`, `DiagramExplorer`, `Shell`; Virtual CLI engine output /
  help text in `cli.ts`; `tutor.ts` replies.

- [x] **`CliLab.reset()`** — now also resets `hintIdx` so the cleared
  session doesn't repersist stale hint state.

- [x] **`MermaidBlock`** — `securityLevel` is now `'strict'`.

- [x] **`PythonLab`** — draft persistence debounced (400 ms) instead of a
  localStorage write per keystroke.

- [x] Engine fidelity nits — all addressed:
  - `export FOO` (no `=`) initialises the var instead of erroring;
    identifiers must start with `[A-Za-z_]`.
  - `echo -n` supported (no trailing newline through redirect).
  - `echo ~` expands to HOME (`~` and `~/…` at word start, unquoted).
  - Glob expansion: `*`/`?` in unquoted words expand against the VFS
    (dotfiles skipped unless pattern starts with `.`; literal when no match;
    multi-segment globs stay literal).
  - Mixed quoting fixed via a per-char quote mask: `echo 'a'$USER` →
    `alearner`; `\$VAR` and `"\$VAR"` stay literal.
  - `head a b` prints `==> file <==` headers and slices per file.
  - `docker run -e`/`-p`/`--name` without a value → `flag needs an argument`
    (125) instead of pushing `undefined`.
  - `$?` expanding to the previous *line's* exit code matches real bash
    (expansion happens before the pipeline runs) — no change.

- [-] `hypCount` in `DebugSim` — kept; it is displayed in the completion
  summary. Not folded into `debugScore` by design (efficiency is measured
  via diagnostics, not hypothesis count).

## Dependencies

- [x] `react-router-dom` 6.28 → **7.18.8** (open redirect / ReDoS
  advisories). Tests + `vite build` pass on v7.
- [ ] `tinypool` criticals via `vitest` — dev-only. Fix requires a vitest
  major bump (which in turn wants a newer vite). Defer to a dedicated
  toolchain upgrade.

## Verified strengths (keep)

- Engine pure/tested; `evaluate` checks real state not typed commands.
- Session-restore-via-replay is deterministic and StrictMode-safe.
- Per-criterion detail strings in `runCheck`.
