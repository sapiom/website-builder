import { createFetch } from "@sapiom/fetch";

// Lazily created: @sapiom/fetch throws when the API key is missing, and a
// module-level call made `next build` fail during page-data collection and
// would crash any import of this module when the env var is absent. Deferring
// creation to first use turns that into a normal per-request error that the
// orchestrator's existing error handling can surface to the user.
let defaultClient: typeof fetch | null = null;

function getDefaultClient(): typeof fetch {
  if (!defaultClient) {
    defaultClient = createFetch({
      apiKey: process.env.SAPIOM_API_KEY,
    });
  }
  return defaultClient;
}

// Cache clients by agentName to avoid recreating on every call.
// Bounded: agentName is derived from client input, so an uncapped Map would
// be an unbounded memory growth vector. On overflow the oldest entry is
// evicted (Map preserves insertion order); an eviction only costs one client
// re-creation.
const MAX_AGENT_CLIENTS = 500;
const agentClients = new Map<string, typeof fetch>();

function getClient(agentName?: string): typeof fetch {
  if (!agentName) return getDefaultClient();
  let client = agentClients.get(agentName);
  if (!client) {
    if (agentClients.size >= MAX_AGENT_CLIENTS) {
      const oldest = agentClients.keys().next();
      if (!oldest.done) agentClients.delete(oldest.value);
    }
    client = createFetch({
      apiKey: process.env.SAPIOM_API_KEY,
      agentName,
    });
    agentClients.set(agentName, client);
  }
  return client;
}

export async function sapiomFetch(
  service: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    agentName?: string;
  } = {}
): Promise<Response> {
  const { method = "POST", body, headers = {}, agentName } = options;

  const url = `https://${service}.services.sapiom.ai${path}`;
  const client = getClient(agentName);

  return client(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}
