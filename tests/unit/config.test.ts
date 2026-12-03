import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveConfig } from '../../src/concierge/chat/JtvChat';

afterEach(() => vi.unstubAllEnvs());

describe('resolveConfig', () => {
  it('uses the config prop without any env vars', () => {
    vi.stubEnv('VITE_ALGOLIA_APP_ID', '');
    vi.stubEnv('VITE_ALGOLIA_SEARCH_API_KEY', '');
    vi.stubEnv('VITE_JTV_AGENT_ID', '');
    expect(resolveConfig({ appId: 'APP', apiKey: 'KEY', agentId: 'AGENT' })).toEqual({
      appId: 'APP',
      apiKey: 'KEY',
      agentId: 'AGENT',
    });
  });

  it('falls back to env vars for missing fields', () => {
    vi.stubEnv('VITE_ALGOLIA_APP_ID', 'ENV_APP');
    vi.stubEnv('VITE_ALGOLIA_SEARCH_API_KEY', 'ENV_KEY');
    vi.stubEnv('VITE_JTV_AGENT_ID', 'ENV_AGENT');
    expect(resolveConfig({ agentId: 'AGENT' })).toEqual({
      appId: 'ENV_APP',
      apiKey: 'ENV_KEY',
      agentId: 'AGENT',
    });
  });

  it('names every missing value', () => {
    vi.stubEnv('VITE_ALGOLIA_APP_ID', '');
    vi.stubEnv('VITE_ALGOLIA_SEARCH_API_KEY', '');
    vi.stubEnv('VITE_JTV_AGENT_ID', '');
    expect(() => resolveConfig({ appId: 'APP' })).toThrow(/apiKey.*agentId/);
  });
});
