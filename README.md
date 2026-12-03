# Ask JTV Concierge

A conversational shopping panel for JTV, built on Algolia's React InstantSearch `Chat` widget
and powered by an Algolia Agent Studio agent.

The browser talks to Algolia and Agent Studio directly with a search-only key. There is no
application server.

> **Requires a published Agent Studio agent.** The agent's instructions, tools and indices are
> configured in Agent Studio and handed over separately; this repo is the front end only.

## Two ways to integrate

|                | Embed (script tag)                                 | Direct (React component)                                                           |
| -------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Works on       | Any site                                           | React 19 sites                                                                     |
| What you add   | One `<script>` tag                                 | `<Concierge>` in your app                                                          |
| Isolation      | Panel runs in an iframe; host CSS cannot affect it | Shares your page; class names are prefixed `jtv-`                                  |
| Product clicks | Loader navigates via a URL template                | Your router, via `onNavigate`                                                      |
| Example        | [`index.html`](index.html)                         | [`react.html`](react.html), [`examples/react-mount.tsx`](examples/react-mount.tsx) |

## Quick start

```bash
cp .env.example .env.local   # fill in the three values
npm install
npm run dev                  # http://localhost:5173
```

- `http://localhost:5173/`: embed example
- `http://localhost:5173/react.html`: React example

| Variable                      | Value                                                                                                                         |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `VITE_ALGOLIA_APP_ID`         | Algolia application ID                                                                                                        |
| `VITE_ALGOLIA_SEARCH_API_KEY` | **Search-only** API key. It ships to the browser: restrict it in the Algolia dashboard (HTTP referrers, indices, rate limit). |
| `VITE_JTV_AGENT_ID`           | Published Agent Studio agent ID                                                                                               |

## Embed integration

`npm run build` outputs a static site in `dist/`. Host it on any static host, then add one tag to
the host page:

```html
<script
  src="https://<concierge-host>/concierge/loader.js"
  data-jtv-target="#siteSearchForm"
  data-jtv-pdp-template="https://www.jtv.com/product/{id}"
  data-jtv-panel-url="/src/embed/frame.html"
  defer
></script>
```

| Attribute               | Purpose                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `data-jtv-target`       | Selector of the element the "Ask JTV" chip is appended to (e.g. the search form). Without it, the chip floats on the left edge. |
| `data-jtv-pdp-template` | Product page URL; `{id}` is replaced with the product's objectID.                                                               |
| `data-jtv-panel-url`    | Path of the panel page on the Concierge host. Default `/frame.html`; the Vite build serves it at `/src/embed/frame.html`.       |

Clicking the chip opens the panel with the text from the host's search input. The iframe is
created lazily on first use.

**JavaScript API** (`window.JTVConcierge`): `ask(text?)`, `open()`, `close()`.

**DOM events** on `window`:

| Event                 | When                                         | `detail`             |
| --------------------- | -------------------------------------------- | -------------------- |
| `jtv:concierge:open`  | Panel opened                                 |                      |
| `jtv:concierge:close` | Panel closed                                 |                      |
| `jtv:product-click`   | Shopper clicked a product, before navigation | `{ productId, url }` |

**postMessage contract** (loader ↔ iframe, origin-checked, `source: 'jtv-concierge'`):

| Direction    | `type`          | Payload                                                                              |
| ------------ | --------------- | ------------------------------------------------------------------------------------ |
| host → panel | `ask`           | `text` (max 2000 chars)                                                              |
| host → panel | `open`, `close` |                                                                                      |
| panel → host | `ready`         | Sent once on load. The only message posted to `*`.                                   |
| panel → host | `resize`        | `minimized`, `height`: the loader shrinks the iframe to the title bar when collapsed |
| panel → host | `product-click` | `productId`                                                                          |
| panel → host | `closed`        | The loader hides the iframe                                                          |

The first host message pins the host origin; later messages from other origins are ignored.

## React integration

```tsx
import { useRef } from 'react';
import 'instantsearch.css/components/chat.css';
import { Concierge, type ConciergeHandle } from './concierge'; // src/concierge

function App() {
  const concierge = useRef<ConciergeHandle>(null);
  return (
    <>
      <button onClick={() => concierge.current?.ask('gold hoops')}>Ask JTV</button>
      <Concierge
        ref={concierge}
        config={{ appId: '…', apiKey: '…', agentId: '…' }}
        context={() => ({ product: currentProductId })}
        onNavigate={(path) => router.push(path)} // e.g. "/product/ABC123"
        anchorSelector=".site-nav"
      />
    </>
  );
}
```

Copy `src/concierge/` into your app; `src/concierge/index.ts` lists the public exports.
Peer dependencies are in `package.json` (`react` 19, `react-instantsearch` 7.51,
`instantsearch.js`, `instantsearch-ui-components`, `instantsearch.css`, `algoliasearch`,
`lucide-react`). The JTV star icons must be served at `/assets/jtv-star-dark.png` and
`/assets/jtv-star-light.png` (see `public/assets/`).

| Prop             | Type                                      | Purpose                                                                                                              |
| ---------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `config`         | `{ appId, apiKey, agentId }`              | Credentials. Falls back to the `VITE_*` env vars in Vite builds.                                                     |
| `context`        | `() => Record<string, string>`            | Extra page facts sent with each turn (e.g. the product being viewed). The current date and timezone are always sent. |
| `onNavigate`     | `(path: string) => void`                  | Called for in-panel product links instead of a full page load, so the conversation survives.                         |
| `anchorSelector` | `string`                                  | Element the panel hangs below (usually the nav); it follows it on scroll.                                            |
| `onClose`        | `() => void`                              | Shopper closed the panel.                                                                                            |
| `onSizeChange`   | `(size: 'normal' \| 'minimized') => void` | Panel collapsed or restored.                                                                                         |
| `persistState`   | `boolean` (default `true`)                | Remember open/collapsed across reloads (sessionStorage).                                                             |

**`ConciergeHandle`** (via `ref`): `ask(text?)` opens the panel with a draft, `close()`, and
`minimize()`.

## Analytics

If the host page has Google Analytics (`window.gtag`), the panel sends `concierge_open` and
`concierge_close` events (`widget_name: 'jtv_concierge'`) to the host's configured property.
No shopper text is ever sent.

## Project layout

```
src/concierge/   the panel (the product)
  chat/          JtvChat (Chat widget wiring), ProductCard, StarterChips, loader, styles
src/embed/       loader.ts (script tag), frame.html + frame.tsx (iframe page)
examples/        host-page stand-ins for the two examples
tests/unit/      Vitest unit tests
tests/e2e/       Playwright tests (embed contract, React smoke)
```

## Scripts

| Command                                                       |                                                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run dev`                                                 | Build the loader, start Vite on :5173                                                                        |
| `npm run build`                                               | Typecheck, build the loader, build `dist/`                                                                   |
| `npm test`                                                    | Unit tests                                                                                                   |
| `npm run test:e2e`                                            | Playwright, against a running `npm run dev` (uses installed Chrome). Set `JTV_EMBED_ORIGIN` if not on :5173. |
| `npm run lint` / `npm run typecheck` / `npm run format:check` | Static checks                                                                                                |
