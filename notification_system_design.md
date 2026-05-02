# Frontend Notification System Design

## Components

| Piece | Responsibility |
|--------|------------------|
| **Page shell** (`index.html`) | Markup, minimal CSS, inline app logic. |
| **Notification composer** | Text input, **Send**, **Clear messages** controls. |
| **Message feed** | `<ul id="list">` displays queued notifications. |
| **Logging middleware** (`logging_middleware/logger.js`) | Single `Log()` function: POST JSON to `/evaluation-service/logs` with `Authorization: Bearer <token>`. |

## Architecture

```mermaid
flowchart LR
    subgraph browser [Browser]
        UI[HTML UI]
        MW[logger.js]
    end
    subgraph remote [Evaluation service]
        API["POST /evaluation-service/logs"]
    end
    UI -->|"user events"| UI
    UI -->|"Log(stack, level, package, message, token)"| MW
    MW -->|"HTTPS JSON + Bearer"| API
```

- **No student backend.** The browser talks only to the evaluator’s logging endpoint and runs simulated latency locally for “API” behaviour.
- **Separation:** UI code calls `Log()`; `logger.js` owns URL, headers, and payload shape.

## Flow

1. **Script load** — First call: `Log(..., "App started", ...)` (first-function rule). Then `window.onload` logs **page** lifecycle, **style** layout note, **state** of empty list.
2. **Send** — **hook** (handler entry) → **before action** (read input, validation prep) → **error** path if empty → else **api** simulation (two steps) → **after action** (append `<li>`, log **state** + **success**).
3. **Clear** — **hook** → **before action** → **warn** if nothing to clear → else remove nodes → **success** + **after action** logs.
4. **Fatal** — Only if critical DOM nodes are missing (defensive path).

## Logging explanation

- **`stack`** — Always `"frontend"` for this track.
- **`level`** — One of: `debug`, `info`, `warn`, `error`, `fatal` (used across lifecycle, validation, success, and rare fatal DOM checks).
- **`package`** — Only allowed frontend values: `api`, `component`, `hook`, `page`, `state`, `style`. Maps roughly to: HTTP-shaped steps, controls/widgets, handler entry, document/page lifecycle, DOM/data shape, presentation/layout.
- **Payload** — JSON: `{ stack, level, package, message }` (see middleware). Messages are specific to the action (not generic placeholders).

### Bearer token (evaluation)

The **access code** from email is used only in **`POST /evaluation-service/register`** and **`POST /evaluation-service/auth`** bodies. The **`access_token`** (JWT) returned by **`/auth`** is what must be sent as **`Authorization: Bearer …`** to **`POST /evaluation-service/logs`**. Using the raw access code as Bearer causes **401**.

## Features

- Compose message, send, list updates; clear entire feed with guards and logs.
- Simulated notification API (delay + logs under **`api`**).
- Evaluation logs sent from the browser with Bearer token.
