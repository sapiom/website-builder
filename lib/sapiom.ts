import { createFetch } from "@sapiom/fetch";

const sapiomFetchClient = createFetch({
  apiKey: process.env.SAPIOM_API_KEY,
});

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

  const url = `https://${service}.services.sapiom.ai${path}`;

  return sapiomFetchClient(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}
