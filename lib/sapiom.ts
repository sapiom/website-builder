const SAPIOM_API_KEY = process.env.SAPIOM_API_KEY;

if (!SAPIOM_API_KEY) {
  console.warn("SAPIOM_API_KEY is not set. API calls will fail.");
}

export async function sapiomFetch(
  service: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Promise<Response> {
  const { method = "POST", body, headers = {} } = options;

  const url = `https://api.sapiom.com/v1/${service}${path}`;

  return fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SAPIOM_API_KEY}`,
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}
