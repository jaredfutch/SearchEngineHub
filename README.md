# SearchEngineHub — Research Desktop

**One query. Many independent search windows.** Tech-World LLC's original multi-search experiment, restored as a gold-and-black research desktop. Version **3.1.0**.

![Original project emblem](Seal.png)

## Run it

Download the raw [SearchEngine.html](https://raw.githubusercontent.com/jaredfutch/SearchEngineHub/main/SearchEngine.html) (or index.html) and open in a JavaScript-enabled browser. Both files include all styling, scripts and the original emblem. No external assets or build step are needed to use the app. Internet is needed for live searches. Android file viewers that block JavaScript or network access may require ordinary HTTPS hosting.

Enter a query and choose **New search window**. Each search creates an independent movable, resizable window. Switch provider tabs within it; a second query leaves previous windows intact. Drag the title bar, use the bottom-right resize grip, maximize/restore, minimize to dock, close individually, tile, cascade or close all. On narrow displays, windows stack vertically with maximize/minimize/close retained. Up to 20 windows are allowed. No search history is persisted.

## Optional local web-search mode (v3.1)

The included Node.js bridge serves the same research desktop and relays general web search to an operator-configured SearXNG instance. Result titles, URLs, snippets and engine labels are rendered directly into native movable search windows, not an iframe. It binds only to 127.0.0.1, rejects cross-origin requests, limits concurrent searches, enforces a timeout and restricts upstream response size. It does not log query text. This is a single-user local-development service, not a public production server. SearXNG handles external provider queries; it does not guarantee results from every engine.

Requirements: Node.js 20+; Docker with Compose if you do not already have a local SearXNG instance.

From the repository directory, on Windows PowerShell:

```powershell
$env:SEARXNG_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
docker compose up -d
node server.cjs
```

Open http://127.0.0.1:8790/ on the same computer. The workspace preselects SearXNG in local mode. Type a query and choose New search window. If you already have SearXNG with JSON enabled, set SEH_UPSTREAM to its base URL before running Node; Docker is unnecessary in that case. SEH_PORT changes the bridge port. The bundled Compose configuration is a starter, uses an unpinned latest image, and has not been runtime validated; pin a tested version for repeatable deployments. Do not expose the bridge to the public internet. For mobile access, an authenticated HTTPS deployment and separate security review are required; localhost on a phone does not reach a desktop. The standalone file remains independently supported.

Verify SearXNG JSON directly at http://127.0.0.1:8080/search?q=physics&format=json and the bridge at http://127.0.0.1:8790/search?q=physics. The bridge /health endpoint confirms only that the local process responds, not upstream health. Press Ctrl+C to stop Node, and run docker compose down to stop the bundled SearXNG service. No external deployment has been performed.

## What actually returns results

| Provider | Mode |
| --- | --- |
| Wikipedia | Live article search via MediaWiki API |
| GitHub | Live public repository search via REST API (rate limits apply) |
| Crossref | Live scholarly metadata via REST API |
| SearXNG | Optional live general web results from your own configured server |
| Dogpile, Google, Bing, Brave, DuckDuckGo and other destinations | Real external search URL; optional iframe where allowed |
| MetaCrawler | Historical homepage link; current query endpoint unverified |

The default selection includes Wikipedia, GitHub, Crossref and Dogpile. Only the active source tab is fetched, reducing network requests. Switching tabs cancels pending requests. Real API results render as text and links, never as injected provider HTML. Search errors and empty results are shown explicitly.

Google/Bing and other providers can restrict framing and cross-origin reads. The optional iframe does not override provider restrictions or guarantee embedding. The Dogpile URL is documented at https://www.dogpile.com/about. Its in-frame behavior has not been validated. MetaCrawler is retained for historical reference, not represented as a functioning query API.

### General web results via SearXNG

Enter the base URL of a SearXNG instance you control, select it as a provider, then start a new search. Configure the server to allow JSON output (search.formats includes json), and host the app on the same origin or configure explicitly authorized CORS for your app origin. Remote connections require HTTPS; localhost HTTP is accepted for local testing. Do not expose credentials in public HTML or configure indiscriminate public CORS on a private server. See https://docs.searxng.org/dev/search_api.html. The integration is implemented but no SearXNG server is supplied or deployed by this repository.

### API documentation

- https://www.mediawiki.org/wiki/API:Search
- https://www.mediawiki.org/wiki/API:Cross-site_requests
- https://docs.github.com/en/rest/search/search
- https://www.crossref.org/documentation/retrieve-metadata/rest-api/

## Develop and test

Run `node --test tests/server.test.cjs` for loopback HTTP integration tests. They use a controlled fixture backend, not a live search provider; passing does not certify live internet search.

Edit src/page.html, styles.css, search.js or app.js; run `node scripts/build.js` to regenerate both HTML entry points. Run `node scripts/build.js --check` and `node --test tests/*.test.js` (Node.js 18+). Fixture tests cover safe result mapping, URL construction, input validation and positioning. Manual acceptance: query two different terms, switch sources, confirm actual network responses, drag/resize/maximize/minimize/restore/close, test mobile stacking, and test blocked frames and unavailable server errors. Live provider behavior and physical Android runtime require verification.

No backend analytics, API keys, persistent search history or third-party scripts are included. Queries are sent to the selected source when its live tab opens or when a user opens its search page. Providers have their own privacy and usage policies. Original code and images remain in Git history.
