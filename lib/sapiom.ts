import { createFetch } from "@sapiom/fetch";

// Cache clients by agentName to avoid recreating on every call
const agentClients = new Map<string, typeof fetch>();

function getClient(agentName: string): typeof fetch {
  let client = agentClients.get(agentName);
  if (!client) {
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

  // SECURITY FIX: Prevent unauthenticated paid-API abuse by strictly requiring a verified session (agentName).
  // This ensures that the server's default SAPIOM_API_KEY cannot be consumed by unauthenticated callers.
  if (!agentName) {
    throw new Error("Unauthorized: Paid API requests require a verified session/agent.");
  }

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