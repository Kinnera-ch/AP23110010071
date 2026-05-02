# AP23110010071 — Frontend notification + logging

## Working URL (use this in the browser)

Serve the **repository root** (the folder that contains `logging_middleware/` and `notification_app_fe/`), then open **exactly** one of these:

| URL | When to use |
|-----|----------------|
| [http://127.0.0.1:8765/notification_app_fe/index.html](http://127.0.0.1:8765/notification_app_fe/index.html) | **Recommended** — matches a typical `python -m http.server 8765` setup. |
| [http://localhost:8765/notification_app_fe/index.html](http://localhost:8765/notification_app_fe/index.html) | Same server; `localhost` instead of `127.0.0.1`. |

**Why not `file://`?** Opening `index.html` directly from disk can block or alter requests to `http://20.207.122.201/...` (CORS / context). Use **`http://`** as above so `logger.js` and evaluation APIs behave the same way as in your screenshots.

**Wrong places to check DevTools:** A Google **New Tab** or any site that is **not** this URL will **not** show `POST …/evaluation-service/logs` from this project. DevTools only shows traffic for **the tab that loaded the app**.

### Start the local server (Windows PowerShell)

From the folder that contains `notification_app_fe` and `logging_middleware`:

```powershell
Set-Location "c:\Users\Kinnera\OneDrive\Desktop\AP23110010071"
python -m http.server 8765
```

Then paste into the address bar:

```text
http://127.0.0.1:8765/notification_app_fe/index.html
```

If you use another port, change **`8765`** in the URL to match (for example `8080` → `http://127.0.0.1:8080/notification_app_fe/index.html`).

Optional (Node): from the same repo root, `npx serve .` and follow the printed URL, then add `/notification_app_fe/index.html`.

---

## Project layout

| Path | Role |
|------|------|
| `logging_middleware/logger.js` | `Log(stack, level, packageName, message, token)` → `POST http://20.207.122.201/evaluation-service/logs` with Bearer JWT. |
| `notification_app_fe/index.html` | UI, register/auth to obtain JWT, notification + logging flows. |
| `notification_system_design.md` | Components, flow, architecture, logging / token notes. |

### Allowed log payload enums (do not use other values)

- **`stack`:** `frontend`
- **`level`:** `debug`, `info`, `warn`, `error`, `fatal`
- **`package`:** `api`, `component`, `hook`, `page`, `state`, `style`

### Evaluation API base

All calls use host **`http://20.207.122.201`** with paths under **`/evaluation-service/`**:

- `POST /register` — access code + profile → `clientID`, `clientSecret`
- `POST /auth` — credentials + access code → **`access_token`** (this is the **Bearer** for `/logs`)
- `POST /logs` — JSON log body + `Authorization: Bearer <access_token>`

The **email access code** is **not** the Bearer token for `/logs`.

---

## First-time setup on the page

1. Open the **working URL** above (not `file://`, not a random tab).
2. Fill **college email**, **name**, **mobile**, **GitHub username** (username only, e.g. `Kinnera-ch`, not a full `https://github.com/...` URL), **roll number**, **access code**.
3. Click **Register & get logging token** (first time). The page stores `clientID` / `clientSecret` and **`access_token`** in `sessionStorage`, then reloads.
4. If you already registered in this browser, use **Auth only (already registered)** to refresh the JWT.

After reload you should see **JWT loaded** on the page and successful **`logs`** requests in Network (**200** or **201**).

---

## How to test the app

1. Reload the app URL — Console should show `Log sent:` lines for successful posts.
2. Click **Send** with an empty field — expect an error-level log and an alert.
3. Type a message and click **Send** — list updates; API simulation logs run.
4. Click **Clear messages** with an empty list (expect **warn**) and with items (expect clear + success logs).

---

## Verify logging (evaluation checklist)

Use DevTools on the **same tab** as the app (**F12** or right‑click → **Inspect**).

1. **Console** — Look for:  
   `Log sent: … | POST evaluation-service/logs → HTTP` **`200`** or **`201`**.  
   **401** → complete **Register** / **Auth** so Bearer is the JWT from **`/auth`**, not the raw access code.

2. **Network** — Filter **Fetch/XHR** or search **`logs`**. Select **`logs`** → full URL ends with **`/evaluation-service/logs`**.  
   - **Method:** POST  
   - **Status:** **200** or **201** (accepted)  
   - **Payload:** `stack`, `level`, `package`, `message`  
   **400** → open **Response** for the server message; keep log messages ASCII-only in code.

---

## Screenshots for submission

Capture while the address bar shows the **working URL** and DevTools is open on **that** tab:

1. **UI** — Message visible under **Messages** (optional: **Clear messages**).
2. **Console** — `Log sent:` lines with **HTTP 200** or **201**.
3. **Network** — Row **`logs`**, POST to **`…/evaluation-service/logs`**, status **200** or **201**, request payload visible.

---

## GitHub

Use a **public** repo; keep this folder and file names. Do not rename `AP23110010071` roll-number layout if the brief requires it.

```bash
git init
git add .
git commit -m "frontend project"
git remote add origin <your-repo-url>
git push -u origin main
```

Use `master` or another default branch if your org requires it.
