> v0.3.0 ~ "Developers in the window UI"

# v0.3.0 — Developers in the window UI

---
## New

### Developers on the canvas
- **Dock flyout:** Dashboard, API keys, Webhooks, WebSockets, Events and Logs are listed in the canvas dock, from the same list the classic sidebar reads.
- **Records open as sheets over their list:** an event, a request log and a webhook endpoint open over the list they came from instead of on a page of their own. Old links (`/webhooks/:id`, event and log links) still open them.
- **Forms open as sheets:** creating and editing an API key or a webhook, exporting API keys and listening on a channel open as sheets on Developers pages (as modals elsewhere). Cancel puts back unsaved edits, and the webhook event picker filters as you type.

### Webhooks
- An endpoint's sheet shows the host, status and mode with the URL once (copy), Edit, Reload, and Disable / Delete in the ⋯ menu; its events and credential scope in one line, flagged when it takes all events or all credentials.
- **Deliveries as a timeline** (All / OK / Failed, a date field, Load more) beside an inspector with the HTTP code, response time, method and attempt, then Request / Response / Headers with Copy and View event.
- **Resend a failed delivery** (needs the `developers update webhook` permission) — the logged payload is sent again to the endpoint's current URL, and the timeline reloads.
- Delivery times read short — `17:42:02` today, `Dec 16, 17:42` earlier this year — with the full date on hover.

### Logs, events, sockets and API keys
- **Request logs** list time, method, path, status, duration and key; a request opens with its response, request and headers, credentials masked, and **Copy as cURL**.
- An **event** opens with its id, time, source and method, then its description and payload.
- The **socket console** is a window: connection state and Clear in its bar, the channel, then events newest first with a one-line payload (the last 500 are kept).
- **Rolling an API key** shows the key and when it was last used, warns that the current key stops at once, and offers the new key's expiry as a segmented choice.
- The **View test data** toggle and key picker follow the account menu's Test mode switch (they share ember-core's sandbox service).
- Every text field has a placeholder, and fields named by the server show their label.
- Pages, widgets and panels use the console's `--fb` design tokens in light and dark (the socket console keeps its own dark palette).

---
## Fixed

- The sockets list's **Watch Channel** link shows its label instead of being clipped to an icon.
- Cancelling a new webhook endpoint no longer fails on a shared default for its events; a rollback that throws still closes the sheet.
- "Test data" in the API key picker clears the choice instead of storing the text `"null"`.

---
## Upgrading

- Requires **Fleetbase console v0.10.0** or later: `@fleetbase/ember-core` and `@fleetbase/ember-ui` **^0.5.0**.
- Resending a webhook delivery needs **fleetbase/core-api ^2.1.0** (`POST int/v1/webhook-request-logs/{id}/resend`).
- The event, log and webhook detail routes moved under their lists (`events.index.view`, `logs.index.view`, `webhooks.index.view`); `webhooks.view` remains as a redirect.
- No migrations and no configuration changes.

---
## Need help?
- [GitHub Discussions](https://github.com/fleetbase/fleetbase/discussions)
- [Discord](https://discord.gg/HnTqQ6zAVn)
---
