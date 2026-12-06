# Reaper Mail

Disposable-email web client built with Vue 3, Vite, and Tailwind CSS.

- Frontend: <https://reaper-mail.pages.dev>
- API: <https://temp-mail.itstachi.workers.dev>
- API documentation: <https://temp-mail.itstachi.workers.dev/>

## Features

- Generate or enter temporary mailbox names
- Receive mail on `raverse.web.id` and `nurulhudagajahan.web.id`
- Automatic inbox refresh
- Read HTML and plain-text messages
- Download and delete attachments
- Delete individual messages or an entire mailbox
- Deep-link directly to a mailbox
- Light and dark themes
- Indonesian, English, Spanish, Chinese, and Hindi interface
- Responsive and keyboard-accessible controls

## Privacy model

Mailboxes are public and unauthenticated. Anyone who knows a mailbox address can read or delete its messages. Do not use Reaper Mail for passwords, account recovery, financial information, identity documents, or other sensitive data.

Messages are automatically cleaned up by the backend after the configured retention window.

## Local development

```bash
npm install
npm run dev
```

Production build:

```bash
npm test
npm audit
npm run build
npm run preview
```

## Tech stack

- Vue 3
- Vite 8
- Tailwind CSS 4
- Lucide Vue
- Vitest

## Backend

The backend lives in the separate `reaper-mail-api` repository. It runs on Cloudflare Workers and uses Email Routing, D1, and R2.
