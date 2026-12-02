# iApply frontend – agent notes

This project's Baseline target is Widely available.

- Prefer native platform features (`<dialog>`, Popover API, CSS anchor positioning, `light-dark()`, `:has()`, view transitions) over JS workarounds.
  Where a feature is newer than the Baseline target, use the guide's feature-detected fallback.
- Consult Modern Web Guidance before building a pattern:
  `npx modern-web-guidance@latest search "<what you build>"` then `npx modern-web-guidance@latest retrieve "<id>"`.
  Run `npx modern-web-guidance@latest legacy-scan src` before finishing.
- Security (see DEPLOYMENT.md): no inline scripts, no `eval`, no CDN fonts/scripts, no new third-party origins,
  no `dangerouslyDisableSandbox`-style shortcuts, no `dangerouslySetInnerHTML`. Fonts are self-hosted (`@fontsource-variable`).
- Never cache authenticated API responses in the service worker; keep the `/account/`, `/tracker/`, `/admin/` denylist.
- Backend API contract is fixed; do not change request/response shapes.
