# Responsive and chat notification change log

## Implemented
- Shared a single chat Socket.IO instance between the existing chat hook and the global notification listener, with reference-counted lifecycle management.
- Added a notification component mounted in the authenticated dashboard layout so messages can be announced outside the chat page.
- Used the existing `chat:message` event and existing chat lookup endpoint; no backend payload or endpoint changes.
- Added self-message filtering, message-ID deduplication, dismiss timers, maximum four stacked notifications, group names when chat lookup succeeds, and chat navigation.
- Adjusted dashboard tablet sidebar behavior and enabled horizontal scrolling in the content viewport; constrained embedded inputs and images with Tailwind utilities.

## Limitations and follow-up verification required
- This is a targeted first implementation, **not** a complete audit or full responsive refactor of every page, table, modal, or form.
- Production build and browser/device checks were not completed because dependencies could not be installed in the available execution window.
- Real backend Socket.IO notifications, group sender metadata, read receipts, and chat navigation require end-to-end testing with authenticated accounts.
- Existing CSS files and inline styles remain in the original application; converting all of them to Tailwind-only without regression requires a full component-by-component migration.
- Existing API calls and business logic were intentionally left unchanged.

## Verify
1. `npm ci`
2. `npm run build`
3. `npm start`
4. Test mobile widths 320, 375, 768, 1024 and desktop 1440px.
5. Log in as two users, send messages while recipient is on another page, verify popup, dismiss, and navigation.
6. Repeat for group messages, reconnects, unread counts, attachments and read receipts.
