# GTST Main Exam Portal — Android WebView, Backend Handoff & Deployment Guide

This document records the exact architecture discovered in `https://github.com/yaminikavya2003-byte/gtst-main-exam-code.git` and specifies the required native Capacitor Android WebView permissions, Nginx framing header update, and single-use launch-ticket backend contract.

## 1. Exam Portal Architecture Summary (`gtst-main-exam-code`)
- **Frontend**: React + Vite + React Router (`/`, `/student-confirm`, `/dashboard`, `/system-check`, `/proctoring-rules`, `/exam`, `/summary`, `/success`, `/profile`, `/result`), LiveKit / Cloudflare WebRTC proctoring, MediaPipe face tracking, `window.GTSTAndroidBridge` (`src/utils/androidProctoringBridge.js`).
- **Backend**: Node.js + Express 5 + Socket.IO (`backend/src/server.js`), PM2, Nginx (`deploy/nginx/gtst.conf`), dual Supabase + AWS multi-shard RDS/DynamoDB/SQS stack.
- **Production Domain Configured in Repo**: `https://13.235.49.247.sslip.io/` (override via `VITE_GTST_ONLINE_EXAM_PORTAL_URL`).
- **Current Student Auth**: `POST /api/exam/auth/login` and multi-shard `POST /api/gtst/login` verifying `aadhaarNumber` + `dob` against `registrationSupabase.registrations` (strictly requiring `payment_status` in `PAID` / `SUCCESS`) and issuing a 4-hour single-device HS256 student JWT.

### Verified Browser & Android WebView Feature Matrix (Inspected from Source)
| Capability | Used by `gtst-main-exam-code`? | WebView / Backend Requirement |
| --- | --- | --- |
| **WebSockets** | **Yes** (`socket.io-client`, `path: '/socket.io'`) | Nginx `Upgrade`/`Connection` proxy + Capacitor HTTPS WebView |
| **WebRTC** | **Yes** (`RTCPeerConnection`, Cloudflare STUN, `livekit-client`) | `setMediaPlaybackRequiresUserGesture(false)` + HTTPS secure origin |
| **Camera & Microphone** | **Yes** (`navigator.mediaDevices.getUserMedia`) | Origin-verified `WebChromeClient.onPermissionRequest` + `CAMERA`/`RECORD_AUDIO` |
| **Fullscreen API** | **Yes** (`requestFullscreen` / `webkitRequestFullscreen`) | `allowFullScreen` + Android `onShowCustomView` / `onHideCustomView` |
| **Location API** | **No** (not called in exam portal frontend; checked in mobile System Check) | Origin-verified `onGeolocationPermissionsShowPrompt` + `ACCESS_FINE_LOCATION` |
| **Service Workers** | **No** | None required |
| **Cross-Origin Cookies** | **No** (uses `Authorization: Bearer <token>`) | No third-party cookie relaxation required |
| **Third-Party Auth** | **No** (first-party student auth) | None required |
| **Secure-Origin Features** | **Yes** (`getUserMedia`, WebRTC, Fullscreen) | `capacitor.config.ts` `server.androidScheme: 'https'` + `MIXED_CONTENT_NEVER_ALLOW` |

See `/capacitor.config.ts`, `/android-webview/MainActivity.java`, and `/android-webview/AndroidManifest.permissions.xml` for ready-to-apply Android Capacitor configuration.

## 2. Required Backend Changes for Seamless Single-Use Ticket Handoff
The exam portal backend does **not** yet expose a ticket-exchange route. Implement two server-side endpoints:

1. **Give Laurels Mobile App Backend — `POST VITE_GTST_EXAM_LAUNCH_TICKET_API_URL`**:
   - Authenticates caller via existing mobile app session (`HttpOnly` cookie or `Authorization: Bearer`).
   - Re-verifies registration completion, `PAID`/`SUCCESS` payment status, exam eligibility, and schedule window server-side.
   - Generates a cryptographically random 256-bit single-use opaque ticket (`ttl <= 60s`), stored hashed (SHA-256) in shared DB/Redis bound to `{ registrationId, studentClass, examId, expiresAt, usedAt: null }`.
   - Returns `{ eligible: true, ticket, expiresAt, launchUrl: "https://13.235.49.247.sslip.io/" }`.

2. **GTST Main Exam Portal Backend (`gtst-main-exam-code`) — `POST /api/exam/auth/exchange-ticket` (and `/api/gtst/exchange-ticket`)**:
   - Accepts `{ ticket }` over HTTPS `POST` (never via query string).
   - Atomically marks the ticket `used_at = NOW()` (`WHERE ticket_hash = $1 AND used_at IS NULL AND expires_at > NOW()`).
   - Looks up the student in `registrationSupabase.registrations` by bound `registration_id`, verifies `payment_status`, and calls existing `acquireStudentSession(...)` to mint the standard exam session token.
   - Exam portal frontend listens for `window.addEventListener('message', ...)` restricted to the trusted mobile app origin, posts `{ type: 'gtst:handoff-ready' }` to `window.parent`, receives `{ type: 'gtst:launch-ticket', ticket }`, and calls `POST /api/exam/auth/exchange-ticket`.

## 3. Required Nginx & CORS Updates on Exam Portal Server (`deploy/nginx/gtst.conf`)
- Currently `deploy/nginx/gtst.conf` sets `add_header X-Frame-Options "DENY" always;` on both `server {}` and `location = /index.html {}`, which causes Chromium iframes to display a blank grey broken-page icon while still firing `onLoad`.
- **Native Capacitor Android App**: `GtstExamPortalScreen.tsx` automatically detects the Capacitor Android WebView and loads the exam portal directly at top-level inside the same single Android WebView (`window.location.assign`) permitted by `capacitor.config.ts` `allowNavigation` and `MainActivity.java` `shouldOverrideUrlLoading`. This bypasses `X-Frame-Options: DENY` natively without launching Chrome and preserves top-level origin access for Camera, Mic, WebRTC, and Fullscreen.
- **Web / Browser Preview**: Before mounting an `<iframe>`, `GtstExamPortalScreen.tsx` calls `GET /api/gtst/exam-portal/preflight` to inspect reachability, `X-Frame-Options`, and CSP `frame-ancestors` so a broken grey frame is never rendered. To also enable web-preview iframe embedding, replace `X-Frame-Options "DENY"` with origin-restricted CSP framing:
  `add_header Content-Security-Policy "frame-ancestors 'self' https://www.givelaurelsfoundation.com capacitor://localhost https://localhost;" always;`
- Add the mobile app Capacitor origin (`https://localhost`, `capacitor://localhost`, and production web origin) to `STUDENT_ALLOWED_ORIGINS` in the exam backend environment.

## 4. Capacitor Android Native Configuration & WebView Permissions
When initializing Capacitor Android (`npx cap add android`) on the build machine:

### `AndroidManifest.xml` permissions
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
```

### Origin-Validated `WebChromeClient.onPermissionRequest` (`MainActivity.java`)
Only grant `PermissionRequest.RESOURCE_VIDEO_CAPTURE` and `PermissionRequest.RESOURCE_AUDIO_CAPTURE` after:
1. Checking Android runtime permissions (`ContextCompat.checkSelfPermission` for `CAMERA` and `RECORD_AUDIO`), and
2. Validating `request.getOrigin()` strictly equals `https://13.235.49.247.sslip.io` (or the configured production exam portal HTTPS origin). Deny all other origins.
3. Configure `capacitor.config.ts` `server.allowNavigation` to include `13.235.49.247.sslip.io` and `*.givelaurelsfoundation.com` so the Capacitor WebView keeps all navigation inside the single Android WebView and never delegates to Chrome or Custom Tabs.
4. `MainActivity.java` intercepts hardware Back presses while on the exam host with a native exam-safe confirmation dialog (`Stay in Exam` / `Return to Dashboard`, navigating the same WebView back to `https://localhost/gtst/dashboard/online-exam`) and exposes an origin-guarded `GLFExamHost.returnToDashboard()` JS bridge.
