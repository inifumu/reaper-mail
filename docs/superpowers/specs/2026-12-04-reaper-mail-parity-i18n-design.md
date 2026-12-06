# Reaper Mail Frontend Parity and i18n Design

## Goal

Rebuild production frontend behavior inside existing Vue 3, Vite, and compiled Tailwind CSS application, while matching production visual language, restoring missing features, fixing state and API defects, and adding five-language switching.

## Design direction

Reading this as: disposable-mail utility for general users, in a restrained dark-first operational style, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

- Color: zinc neutral surfaces with one indigo accent. Accent identifies interactive focus and product identity, not decoration.
- Layout: centered `max-w-5xl` task flow. Mailbox control is primary focal point; inbox follows in reading order.
- Typography: system sans stack for fast loading and predictable multilingual glyph coverage. Monospace is limited to addresses, counts, and timestamps.
- Spacing: compact header, 24px content rhythm, and 16px mobile gutters support scanning without visual noise.
- Cards: used only for mailbox controls, data states, detail content, and modal surfaces because these need containment.
- Icons: semantic mail, copy, refresh, attachment, delete, theme, language, close, and navigation icons only.
- Motion: short state transitions and spinner feedback only. No decorative entrance choreography.

## Architecture

### API adapter

`src/api/mail.js` owns HTTP behavior. JSON endpoints validate both HTTP status and the backend `{ success, result, error, note }` envelope. Binary download remains a URL action. Backend errors become a normalized `MailApiError` carrying status, name, message, and supported domains.

### Mail state

`src/composables/useMail.js` remains module-global but initialization is guarded so component consumers cannot issue duplicate initial requests. Mailbox identity changes stop polling, invalidate in-flight requests, clear stale data, and close detail/modals. Inbox and detail requests use monotonically increasing tokens so stale responses cannot overwrite current state. One chained 10-second timeout handles background refresh and pauses during detail or modal views.

### Localization

`src/i18n/messages.js` contains dictionaries for:

- `id`: Bahasa Indonesia
- `en`: English
- `es`: Español
- `zh`: 中文
- `hi`: हिन्दी

`src/composables/useI18n.js` detects `navigator.languages`, falls back to English, persists user choice, sets `<html lang>`, and exposes `t(key, params)` plus locale metadata. No external i18n dependency is added.

### URL state

Mailbox deep-links use `/{username}@{domain}` through History API. Startup parses a valid supported mailbox path. Manual sync writes the current address to history. Back/forward navigation reloads mailbox state without Vue Router.

### Components

Existing components remain. New focused units:

- `LanguageMenu.vue`: accessible header language selector.
- `InlineError.vue`: persistent actionable backend errors.
- `AttachmentModal.vue`: aggregate mailbox attachments with loading, empty, error, download, and delete states.
- `AppFooter.vue`: production attribution and real API/upstream links.

`EmailDetail.vue` keeps detail rendering but uses a stricter iframe sandbox. Attachment rendering derives from actual attachment arrays and supports deletion.

## Functional behavior

- Generate, type, select, copy, and sync mailbox.
- Persist mailbox identity and theme.
- Deep-link and browser history support.
- Empty, loading, error, and populated inbox states.
- Ten-second non-overlapping background refresh.
- Open and close email details without stale response races.
- Render plain text and sandboxed HTML email.
- Download and delete per-email attachments.
- View, download, and delete all mailbox attachments in an Escape-closeable modal.
- Confirm destructive actions and disable controls during requests.
- Display backend-supported domains on domain errors.
- Switch language from header across all app copy; selection persists.
- Work in light and dark themes at desktop and mobile widths.

## Accessibility and responsive requirements

- Every interactive element uses native button, link, input, or select semantics.
- Visible focus styles remain in both themes.
- Icon-only controls have translated `aria-label` and title.
- Modal uses `role="dialog"`, `aria-modal="true"`, Escape close, backdrop close, initial close-button focus, and focus restoration.
- Minimum mobile tap target is 44px.
- Mailbox control reflows without horizontal overflow at 320px and wider.
- Inbox rows are keyboard-activatable buttons, not clickable divs.
- Status and toast updates use appropriate live regions.

## Security boundaries

- Do not claim mailbox privacy or authentication.
- Do not inject sender or subject with `innerHTML`.
- HTML email renders in iframe with the minimum sandbox, without `allow-same-origin` or `allow-popups-to-escape-sandbox`.
- Attachment download uses backend-provided content disposition through direct URL navigation.
- API failures never mutate local state as if successful.

## Verification

- Unit tests cover API success/error normalization, locale detection/interpolation, mailbox path parsing, and stale-request protection.
- Production build must pass.
- Browser click-through covers all controls, both themes, all five languages, desktop and mobile.
- Live reference and local screenshots are compared with antislop-pixel.
- Antislop Delivery Gate must pass before completion.
- No deployment or commit occurs.