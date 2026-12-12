# WRK-04: Uptime, Incident Lifecycle & On-Call Rotation Platform

This directory contains the **WRK-04** implementation for `uptime-incident-sentinel` across both **Cloudflare Workers (`workers/`)** and **Telegram Cloud (`tgcloud/`)** runtimes.

## Directory Structure

- `workers/migrations/0100_uptime_sentinel.sql`: Database schema for `monitored_targets`, `incidents`, and `oncall_rotations`.
- `workers/module.ts`: Core domain logic for uptime check evaluation, incident state transitions (`open` -> `acknowledged` -> `resolved`), on-call rotation helpers, and command handling (`/status`, `/incident`, `/ack`, `/resolve`, `/oncall`, `/rotate`).
- `workers/worker.ts`: Cloudflare Worker entry point handling `/health`, `POST` command payloads, and `scheduled` uptime/rotation checks.
- `workers/tests/sentinel.test.ts`: Unit test assertions covering on-call rotation, target check evaluation, incident state transitions, and bot command handling.
- `workers/wrangler.jsonc`, `workers/package.json`, `workers/.dev.vars.example`: Worker configuration and environment template.
- `tgcloud/handlers/commands.ts`: Command parsing and formatted response helpers for Telegram Cloud flows and invalid/unauthorized command rejection.
- `tgcloud/tgcloud/index.ts`: Telegram Cloud entry point supporting `/health`, `/oncall`, and `/rotate` flows alongside scheduled tasks.
- `tgcloud/tgcloud.jsonc`, `tgcloud/app/index.html`, `tgcloud/package.json`: Telegram Cloud runtime configuration and web view files.
