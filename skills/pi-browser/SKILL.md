---
name: pi-browser
description: "Automate Chrome-backed browser interactions with the pi-browser Playwright tools: navigate pages, inspect snapshots, click, type, fill forms, manage tabs, storage, console, network, screenshots, and JS evaluation. Use when the user asks to use Chrome/the browser, inspect a page, test a web UI, automate Playwright-like browser actions, or invokes /skill:pi-browser."
allowed-tools: browser_navigate browser_navigate_back browser_reload browser_snapshot browser_take_screenshot browser_click browser_hover browser_drag browser_type browser_press_key browser_fill_form browser_select_option browser_tabs browser_mouse_move_xy browser_mouse_click_xy browser_mouse_drag_xy browser_mouse_down browser_mouse_up browser_mouse_wheel browser_console_messages browser_console_clear browser_handle_dialog browser_network_requests browser_network_clear browser_network_state_set browser_route browser_route_list browser_unroute browser_cookie_list browser_cookie_get browser_cookie_set browser_cookie_delete browser_cookie_clear browser_localstorage_list browser_localstorage_get browser_localstorage_set browser_localstorage_delete browser_localstorage_clear browser_sessionstorage_list browser_sessionstorage_get browser_sessionstorage_set browser_sessionstorage_delete browser_sessionstorage_clear browser_storage_state browser_set_storage_state browser_evaluate browser_wait_for browser_resize browser_close browser_file_upload
---

# Browser Automation with pi-browser

Use `pi-browser` to automate the user's real Google Chrome browser through Playwright-backed `browser_*` tools.

## Quick start

```text
# Start Chrome with remote debugging, if not already running
~/.pi/agent/bin/chrome-pi-browser

# Connect pi-browser to Chrome
/browser connect

# Inspect the current page
browser_snapshot

# Navigate to a page
browser_navigate https://example.com

# Interact with refs from the snapshot
browser_click <ref>
browser_type <ref> "search query"
browser_press_key Enter

# Take a screenshot when visual state matters
browser_take_screenshot

# Disconnect when finished, if requested
/browser disconnect
```

## Connection commands

These are pi slash commands, not shell commands:

```text
/browser connect        # attach to Chrome on default CDP port 9222
/browser connect 9223   # attach to Chrome on a specific port
/browser launch         # launch a new Chromium instance
/browser status         # show connection and open tabs
/browser disconnect     # disconnect from the browser
```

If `browser_*` tools are unavailable or report no active connection, tell the user to launch Chrome and connect:

```bash
~/.pi/agent/bin/chrome-pi-browser
```

```text
/browser connect
```

## Commands

### Core

```text
browser_snapshot
browser_navigate https://playwright.dev
browser_click <ref-or-selector-or-description>
browser_hover <ref-or-selector-or-description>
browser_drag <source-ref> <target-ref>
browser_type <ref-or-selector-or-description> "text to type"
browser_press_key Enter
browser_fill_form <fields>
browser_select_option <ref-or-selector> <value>
browser_evaluate "document.title"
browser_evaluate "el => el.textContent" <ref>
browser_wait_for <text-or-timeout>
browser_resize 1920 1080
browser_close
```

### Navigation

```text
browser_navigate https://example.com
browser_navigate_back
browser_reload
```

### Keyboard

```text
browser_press_key Enter
browser_press_key ArrowDown
browser_press_key Tab
browser_press_key Escape
browser_press_key Control+A
browser_press_key Meta+L
```

### Mouse

```text
browser_mouse_move_xy 150 300
browser_mouse_click_xy 150 300
browser_mouse_drag_xy 100 200 300 400
browser_mouse_down
browser_mouse_up
browser_mouse_wheel 0 100
```

Prefer element-ref tools such as `browser_click` over raw coordinate tools unless the user explicitly asks for coordinate-based interaction or the target is not accessible in the snapshot.

### Save as / visual evidence

```text
browser_take_screenshot
browser_take_screenshot <ref-or-selector>
browser_storage_state <filename>
browser_set_storage_state <filename>
```

Use screenshots when visual layout, design, or rendering matters. For structure and interactions, prefer `browser_snapshot`.

### Tabs

```text
browser_tabs list
browser_tabs new
browser_tabs new https://example.com/page
browser_tabs select <index-or-id>
browser_tabs close <index-or-id>
```

### Storage

```text
# Cookies
browser_cookie_list
browser_cookie_list --domain example.com
browser_cookie_get session_id
browser_cookie_set session_id abc123
browser_cookie_delete session_id
browser_cookie_clear

# LocalStorage
browser_localstorage_list
browser_localstorage_get theme
browser_localstorage_set theme dark
browser_localstorage_delete theme
browser_localstorage_clear

# SessionStorage
browser_sessionstorage_list
browser_sessionstorage_get step
browser_sessionstorage_set step 3
browser_sessionstorage_delete step
browser_sessionstorage_clear

# Full storage state
browser_storage_state auth.json
browser_set_storage_state auth.json
```

### Network

```text
browser_network_requests
browser_network_clear
browser_network_state_set offline
browser_network_state_set online
browser_route "**/*.jpg" --status 404
browser_route "https://api.example.com/**" --body '{"mock":true}'
browser_route_list
browser_unroute "**/*.jpg"
browser_unroute
```

### DevTools

```text
browser_console_messages
browser_console_messages warning
browser_console_clear
browser_network_requests
browser_evaluate "document.title"
browser_evaluate "JSON.stringify(performance.timing)"
browser_evaluate "el => el.getAttribute('data-testid')" <ref>
browser_handle_dialog accept
browser_handle_dialog dismiss
```

### Files

```text
browser_file_upload ./document.pdf
```

Use file upload only after the page has opened a file chooser or when the tool supports targeting the current chooser.

## Snapshots

After navigation and state-changing actions, take a fresh snapshot:

```text
browser_snapshot
```

Snapshots expose page structure and element refs. Prefer refs from the latest snapshot for follow-up actions:

```text
browser_snapshot
browser_click e15
browser_type e20 "hello"
browser_press_key Enter
browser_snapshot
```

If the full page snapshot is too large or noisy, focus on the relevant region by using a targeted selector/ref when supported, or use `browser_evaluate` to inspect a narrower part of the DOM.

## Targeting elements

Prefer refs from `browser_snapshot`:

```text
browser_snapshot
browser_click e15
```

When refs are unavailable, use selectors or natural descriptions if the tool accepts them:

```text
browser_click "#main > button.submit"
browser_click "Submit button"
browser_type "Search input" "page.click"
```

Use `browser_evaluate` to inspect hidden attributes that are not visible in the snapshot:

```text
browser_evaluate "el => el.id" e5
browser_evaluate "el => el.className" e5
browser_evaluate "el => el.getAttribute('data-testid')" e5
```

## Browser sessions

The default workflow attaches to the user's real Chrome session:

```text
/browser connect
/browser status
/browser disconnect
```

If the user wants a fresh browser instance instead of their current Chrome:

```text
/browser launch
```

If the user has multiple Chromium browsers running, ask which CDP port to use, then connect explicitly:

```text
/browser connect 9223
```

## Installation / recovery

If pi-browser tools are not loaded at all:

1. Ask the user to run `/reload` after installation.
2. Verify the extension exists at `~/.pi/agent/extensions/pi-browser`.
3. If missing, install it from `https://github.com/larsderidder/pi-browser`.

Do not reinstall or run `npm audit fix` unless the user explicitly asks.

## Example: Form submission

```text
/browser connect
browser_navigate https://example.com/form
browser_snapshot
browser_fill_form [{ ref: "e1", value: "user@example.com" }, { ref: "e2", value: "password123" }]
browser_click e3
browser_snapshot
```

## Example: Multi-tab workflow

```text
/browser connect
browser_navigate https://example.com
browser_tabs new https://example.com/other
browser_tabs list
browser_tabs select 0
browser_snapshot
```

## Example: Debugging with DevTools

```text
/browser connect
browser_navigate https://example.com
browser_click e4
browser_type e7 "test"
browser_console_messages
browser_network_requests
browser_snapshot
```

## Example: UI review

When the user asks for UI review or design feedback:

1. Connect/navigate to the page.
2. Capture both structure and visual evidence.
3. Review layout, hierarchy, accessibility, copy, and interaction states.

```text
/browser connect
browser_navigate https://example.com
browser_snapshot
browser_take_screenshot
```

## Safety

- Do not enter credentials, submit purchases, send messages, delete data, change account settings, or perform irreversible actions without explicit confirmation.
- Prefer observe-before-act: `browser_snapshot` before interaction, then another snapshot after state changes.
- Use the user's real Chrome carefully; it may contain logged-in sessions and private data.
