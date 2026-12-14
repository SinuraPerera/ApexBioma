# Security Summary

**Reviewed Files**: 42 (`server.ts`, `vite.config.ts`, `package.json`, `.env.example`, and client source files under `src/`)
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Incomplete Local Data Wipe | `src/pages/ProfilePage.tsx` | 20 | Clicking **Reset Local Data** cleared preferences and Academy progress, but left locally saved JeevaMind study notes (`jeevalink.jeevamind.studyNotes.v1`) behind in `localStorage`. | Medium | Fixed | Added `clearStudyNotes()` in `src/utils/knowledgeRetrieval.ts` and wired it into `ProfilePage.tsx` so resetting local data clears all three browser storage keys and displays confirmation feedback. |
| Server Error Disclosure | `server.ts` | 150 | Error handling in `/api/ai/ask` returned raw upstream SDK error strings directly to HTTP clients, and malformed JSON bodies fell through to Express's default HTML error handler. | Medium | Fixed | Added an explicit `entity.parse.failed` JSON error handler (`400 INVALID_JSON`) and sanitized `/api/ai/ask` catch responses so raw upstream error details stay in server logs while clients receive clean, structured fallback JSON. |
| Server Fingerprinting & Missing Security Headers | `server.ts` | 35 | Express exposed the default `X-Powered-By` header and omitted baseline MIME-sniffing and referrer-policy protections. | Low | Fixed | Disabled `x-powered-by` and added `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` (without blocking iframe preview embedding). |
| Missing API 404 Boundary | `server.ts` | 164 | Unmatched `/api/*` requests fell through to the Vite / SPA HTML fallback instead of returning a structured API error response. | Low | Fixed | Added an `/api` catch-all middleware returning HTTP `404` with `{"error": "API route not found.", "code": "API_NOT_FOUND"}` before Vite/SPA fallback handling. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts` | `GEMINI_API_KEY` is read exclusively from server `process.env`; no `VITE_` secret variables or client-side API key usage exist anywhere in `src/`. |
| Safe Rendering | `src/` | Zero instances of `dangerouslySetInnerHTML`, `eval`, or `new Function`; all user inputs and AI responses render via React's default text escaping. |
| Input Validation & Payload Bounds | `server.ts` | Enforces `express.json({ limit: '64kb' })` and validates `prompt` as a trimmed non-empty string capped at `2000` characters before calling Gemini. |
| Dependency Hygiene | `package.json` | Audited lockfile dependencies with `bun audit` (0 known vulnerabilities across 321 packages). |
| Privacy & Offline AAC | `src/services/preferencesService.ts`, `src/pages/CommunicationBoardPage.tsx` | Guest Mode operates without authentication or remote medical-history storage; AAC boards and preferences run locally offline in `localStorage`. |

---

## PoC Verification

### 1. Malformed JSON & Upstream Error Sanitization in AI Proxy

#### Summary
| Field | Value |
|---|---|
| Issue Type | Verbose Error Handling / Default HTML Error Response |
| Impact | Medium |
| Affected File | `server.ts:43-50`, `server.ts:150-163` |
| Test Scenario | `POST /api/ai/ask` with malformed JSON payload `{bad` and transient upstream `503` error |

#### How It Was Fixed
Added an Express JSON body-parser error guard returning `400 INVALID_JSON` for syntax errors, plus sanitized catch-block responses in `/api/ai/ask` that log details server-side and return structured JSON with curated knowledge fallback.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malformed JSON arrives at `POST /api/ai/ask` and fails `express.json()` | Parser throws `entity.parse.failed` |
| 2 | Error middleware at `server.ts:43` intercepts `err.type === 'entity.parse.failed'` | Returns HTTP `400` JSON `{"error":"Validation error: Malformed JSON request body.","code":"INVALID_JSON"}` |
| 3 | Valid request triggers upstream `503` inside `/api/ai/ask` (`server.ts:150`) | Server logs error internally; client receives sanitized `503 UPSTREAM_AI_ERROR` plus grounded repository chunks |

#### Conclusion
**Fix Verified** - Neither malformed JSON payloads nor upstream Gemini failures expose raw HTML stack traces or internal SDK error strings to clients.

---

### 2. Incomplete Local Study-Notes Cleanup on Reset

#### Summary
| Field | Value |
|---|---|
| Issue Type | Residual Browser Storage After User Data Reset |
| Impact | Medium |
| Affected File | `src/pages/ProfilePage.tsx:20-26`, `src/utils/knowledgeRetrieval.ts:276-281` |
| Test Scenario | Save an entry in `jeevalink.jeevamind.studyNotes.v1`, then click **Reset Local Data** on `/profile` |

#### How It Was Fixed
Implemented `clearStudyNotes()` to remove `jeevalink.jeevamind.studyNotes.v1` from `localStorage` and invoked it alongside `resetAllPreferences()` and `resetAcademyProgress()` in `ProfilePage.tsx`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | User triggers **Reset Local Data** in `ProfilePage.tsx` | `handleResetAllLocalData()` executes |
| 2 | Calls `resetAllPreferences()`, `resetAcademyProgress()`, and `clearStudyNotes()` | All three local storage stores are cleared |
| 3 | Confirmed in headless Chromium (`/profile`) | `localStorage.getItem('jeevalink.jeevamind.studyNotes.v1')` returns `null` and confirmation banner renders |

#### Conclusion
**Fix Verified** - Resetting local data completely clears user preferences, Academy progress, and saved study notes from the browser.
