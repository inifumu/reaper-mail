# Reaper Mail Frontend Parity and i18n Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Match production UI and behavior in the Vue frontend, restore missing mailbox and attachment flows, fix API/state defects, and add five-language switching.

**Architecture:** Keep Vue 3 composables and focused components. Centralize HTTP error handling in `mailApi`, guard global mail initialization and request ownership in `useMail`, add a dependency-free dictionary composable, and represent live-only features as Vue components rather than copied inline DOM code.

**Tech Stack:** Vue 3, Vite 8, Tailwind CSS 4, lucide-vue-next, Vitest, Playwright Chromium, antislop-pixel.

**Spec:** `docs/superpowers/specs/2026-12-04-reaper-mail-parity-i18n-design.md`

## Global Constraints

- Preserve Vue, Vite, compiled Tailwind CSS, and lucide-vue-next.
- Do not copy Tailwind CDN or live inline JavaScript.
- Languages are exactly `id`, `en`, `es`, `zh`, and `hi`.
- First visit detects browser language, then persists explicit choice.
- Keep one chained 10-second background timer.
- No deployment and no commit.
- No fabricated privacy or security claims.
- Mobile supports 320px without horizontal overflow.

---

### Task 1: Test Harness and Pure Utilities

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `src/utils/mailboxPath.js`
- Create: `src/utils/mailboxPath.test.js`
- Create: `src/i18n/messages.js`
- Create: `src/composables/useI18n.js`
- Create: `src/composables/useI18n.test.js`

**Interfaces:**
- Produces: `parseMailboxPath(pathname)`, `mailboxPath(address)`, `SUPPORTED_LOCALES`, `detectLocale(languages)`, `useI18n()`.

- [ ] Add Vitest as a dev dependency and `test` script.
- [ ] Write failing tests for valid/invalid mailbox paths, locale detection, persistence-safe language changes, interpolation, and fallback keys.
- [ ] Run tests and confirm failure.
- [ ] Implement pure utilities and localization dictionaries.
- [ ] Run tests and confirm pass.

### Task 2: API Contract Hardening

**Files:**
- Modify: `src/api/mail.js`
- Create: `src/api/mail.test.js`

**Interfaces:**
- Produces: `MailApiError`, `requestJson(url, options)`, `mailApi.getAllAttachments(address, limit, offset)` and validated existing API methods.

- [ ] Write tests where HTTP 404 JSON and `{ success: false }` reject with normalized error.
- [ ] Write tests for successful list/count/detail/delete/attachment envelopes.
- [ ] Run tests and confirm failure.
- [ ] Implement validation and aggregate attachment wrapper.
- [ ] Run tests and confirm pass.

### Task 3: Deterministic Mail State

**Files:**
- Modify: `src/composables/useMail.js`
- Create: `src/composables/mailState.js`
- Create: `src/composables/mailState.test.js`

**Interfaces:**
- Produces state/actions for one-time initialization, mailbox reset, request tokens, manual/background sync, detail, all attachments, deletion, modal state, and URL synchronization.

- [ ] Write tests for one-time initialization, mailbox-change reset, stale detail rejection, stale inbox rejection, and timer pause conditions.
- [ ] Run tests and confirm failure.
- [ ] Extract pure request-token and mailbox-reset helpers.
- [ ] Refactor `useMail` around one initialization owner and one timer.
- [ ] Add deep-link startup, pushState, and popstate handling.
- [ ] Run tests and confirm pass.

### Task 4: Production-Parity Visual Shell and Localization

**Files:**
- Modify: `index.html`
- Modify: `src/style.css`
- Modify: `src/App.vue`
- Modify: `src/components/Header.vue`
- Modify: `src/components/ControlBar.vue`
- Modify: `src/components/Toast.vue`
- Create: `src/components/LanguageMenu.vue`
- Create: `src/components/InlineError.vue`
- Create: `src/components/AppFooter.vue`

**Interfaces:**
- Consumes: `useI18n`, `useMail`, `useTheme`.
- Produces: responsive shell matching production reference with translated controls and persistent errors.

- [ ] Capture live reference with antislop-pixel.
- [ ] Port exact shell proportions, surfaces, borders, footer, title, and content hierarchy.
- [ ] Add accessible five-language menu to header.
- [ ] Reflow mailbox controls at mobile width with 44px targets.
- [ ] Add translated labels, aria labels, placeholders, toast, and error panel.
- [ ] Run build and inspect both themes at desktop/mobile.

### Task 5: Inbox and Detail Behavior

**Files:**
- Modify: `src/components/InboxList.vue`
- Modify: `src/components/EmailDetail.vue`

**Interfaces:**
- Consumes: validated mail actions and `useI18n`.
- Produces: keyboard-accessible inbox rows, safe detail renderer, delete confirmations, and attachment deletion.

- [ ] Replace clickable div rows with semantic buttons and separated delete controls.
- [ ] Wire delete-all to real `useMail` action with pending state.
- [ ] Add translated loading, empty, populated, and error copy.
- [ ] Tighten iframe sandbox and render actual attachment array.
- [ ] Add attachment download/delete controls and pending state.
- [ ] Run component behavior in browser.

### Task 6: All Attachments Modal

**Files:**
- Create: `src/components/AttachmentModal.vue`
- Modify: `src/App.vue`
- Modify: `src/components/InboxList.vue`

**Interfaces:**
- Consumes: `openAttachments`, `closeAttachments`, `allAttachments`, `deleteAttachment`, `getDownloadUrl`.
- Produces: accessible aggregate attachment dialog.

- [ ] Wire inbox paperclip button to open modal.
- [ ] Implement loading, empty, error, and populated views.
- [ ] Implement translated download/delete actions.
- [ ] Implement Escape/backdrop/close button, initial focus, and focus restore.
- [ ] Verify no dead controls.

### Task 7: Verification and Delivery Gates

**Files:**
- Modify only files exposed by verification defects.

**Interfaces:**
- Consumes all application behavior.
- Produces fresh build, tests, browser evidence, pixel comparison, accessibility and antislop reports.

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run antislop detector and contrast checks.
- [ ] Click through every control in both themes and representative languages.
- [ ] Capture desktop and mobile screenshots and compare against live reference.
- [ ] Run antislop Delivery Gate and fix every failure.
- [ ] Report evidence. Do not deploy or commit.
