import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'instantsearch.css/components/chat.css';
import { Concierge, type ConciergeHandle } from '../src/concierge';

/** Direct React integration: the host owns the entry button and routing. */
function HostPage() {
  const concierge = useRef<ConciergeHandle>(null);
  const [query, setQuery] = useState('');
  return (
    <>
      <header className="host-header">
        <span className="host-logo">Host site</span>
        <form id="siteSearchForm" role="search" onSubmit={(event) => event.preventDefault()}>
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="button" onClick={() => concierge.current?.ask(query)}>
            Ask JTV
          </button>
        </form>
      </header>
      <main className="host-main">
        <h1>React example</h1>
        <p>
          <code>&lt;Concierge&gt;</code> mounted as a component. Product links call{' '}
          <code>onNavigate</code>; a real site would route to its product page here.
        </p>
        <p>
          For the script-tag integration, see <a href="/">the embed example</a>.
        </p>
      </main>
      <Concierge
        ref={concierge}
        // Credentials can be passed here; this example falls back to the VITE_* env vars.
        // config={{ appId: '…', apiKey: '…', agentId: '…' }}
        context={() => ({ route: window.location.pathname })}
        onNavigate={(path) => console.info('Navigate to', path)}
        anchorSelector=".host-header"
      />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<HostPage />);
