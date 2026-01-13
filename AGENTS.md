# AGENTS

## Working conventions

- Build features in small, composable pieces.
- Prefer small, focused functions that connect later.
- Keep changes minimal and scoped to the request.
- Avoid large rewrites; iterate incrementally.
- Keep modules organized by domain (commands, config, core helpers).
- Favor small modules over monoliths; wire them together via clear exports.
