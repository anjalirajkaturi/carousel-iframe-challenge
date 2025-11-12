# Test Plan — External iframe integration for Carousel (Playwright, JavaScript) by Anjali Raj Katuri

## Objective
Validate the host page (`host.html`) and the embedded widget (`widget.html`) communicate correctly via `postMessage`, display correct search results, and maintain keyboard accessibility.

## Environment
- Host: `http://localhost:8000/host.html`
- Widget: `http://localhost:8001/widget.html`
- Framework: Playwright (JavaScript, Chromium)
- Local servers: `npx http-server host -p 8000` and `npx http-server widget -p 8001`

## Scenarios Covered
Tc-01. **Valid search → results + resultClick**
- Enter "playwright" → click Search.
- Expect `.result-item` visible → click → host will recieve `{ type: 'resultClick' }`.
**Why:** Proves that the core UX works e2e and that clicking inside the iframe notifies the host via `postMessage`.

TC-02. **Invalid search → no results + searchMetrics(0)**
- Enter non-matching query (e.g. "anjali").
- Expect `.no-results` visible → host ill recieve `{ type: 'searchMetrics', totalResults: 0 }`.
**Why:** Verifies empty state UX and metrics contract.

TC-03. **Keyboard accessibility**
- After valid search, focus `.result-item` → press Enter → host receives `resultClick`.
**Why:** Confirms keyboard a11y so users can perform actions without a mouse.
- 
TC-04. **Host console stability**
- When the page loads, host has **no console errors**.
**Why:** Smoke guard for regressions that could break integration
## How to run tests
npm install
npx playwright install
# in two separate terminals:
npx http-server host -p 8000
npx http-server widget -p 8001
# run hte tests with html report
npx playwright test --reporter=list,html
npx playwright show-report
## Assumptions
-Selectors: Widget uses #query, #searchBtn, .result-item, .no-results
-Host → widget: Host may post { type: 'init' } when iframe loads
-Browser: Executed on Chromium only (multi browser coverage possible but the time limit restricts it)
-Cross-origin policy: The Tests do not access iframe internals. They interact via the UI and assert postMessage events captured in host context
## Additional tests
-Schema validaiton for messages
-more accessibility scenarios: tabbing, screen reader (mac - VO mode)
-stress test scenarios: repeated searches to confirm  proper rate limiting and correct counts