# SearchEngineHub

**One query. Many perspectives.** A local-first, browser-based search workspace by [Tech-World LLC](https://tech-worldllc.com).

Version **2.0.1** rebuilds the original multi-search experiment into a responsive dashboard.

## Features

- 17 destinations across web, research, development, shopping, media and utilities.
- Select any combination of providers, filter by category and generate encoded HTTPS links.
- Open results individually or request multiple tabs. If pop-ups are blocked, individual links still work.
- No account, analytics, external scripts, cookies, backend, API key or stored search history.
- Mobile and desktop layouts, labeled inputs and keyboard navigation.

## Get started

Download either [SearchEngine.html](https://raw.githubusercontent.com/jaredfutch/SearchEngineHub/main/SearchEngine.html) or [index.html](https://raw.githubusercontent.com/jaredfutch/SearchEngineHub/main/index.html) (save the raw file, not GitHub's code-view page). Both are identical, fully self-contained HTML applications with all CSS and JavaScript embedded. Open the downloaded file in a modern JavaScript-enabled browser. No other files are needed. Android file viewers that disable JavaScript entirely may still require a full browser or HTTPS hosting. Enter a query (up to 500 characters), select providers, and choose **Build search links**. No dependencies are needed.

For static hosting, serve the repository directory. GitHub Pages is compatible but is not configured by this update.

## How it works

The standalone HTML is generated from `src/page.html`, `styles.css`, `search.js` and `app.js`. After editing source files, run `node scripts/build.js` to regenerate both entry points; `node scripts/build.js --check` verifies synchronization. `search.js` contains the allowlisted provider registry and URL builder; `app.js` handles selection and rendering. User input is URL-encoded and inserted into the DOM as text. Links open with noopener/noreferrer. Queries are transmitted only when you open a destination. Providers have separate terms and privacy policies; Gmail uses your currently signed-in account. This is a search launcher, not a crawler, results aggregator or AI search service. Provider URLs may change.

## Testing

Node.js 18 or later: `node --test tests/*.test.js`. Covers encoding, invalid inputs, deduplication, provider count and provider-specific URLs. Tests also check standalone packaging and inline JavaScript syntax. Browser smoke test: open the page, try narrow and wide screens, change category, submit by Enter, check generated links and pop-up fallback.

## Migration

Legacy URLs, fixed-width tables, hardcoded session IDs, HTTP links and context-menu blocking have been replaced. Original images remain in the repository but are no longer loaded. Original code remains in Git history. Report broken provider links through GitHub Issues without including private queries or credentials.
