/**
 * Sapiom Governance API helpers (agents + spending rules).
 *
 * These hit api.sapiom.ai (the main gateway) with plain Bearer auth —
 * NOT the *.services.sapiom.ai x402 payment gateways.
 */

const BASE_URL = "https://api.sapiom.ai";

async function governanceFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.SAPIOM_API_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

// ── Agents ──

interface AgentRecord {
  id: string;
  name: string;
  label: string;
  status: string;
  [key: string]: unknown;
}

/** List all agents for the current tenant. */
async function listAgents(): Promise<AgentRecord[]> {
  const res = await governanceFetch("/v1/agents", { method: "GET" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`List agents failed (${res.status}): ${text}`);
  }
  const json = await res.json();
  // JSON:API format — data is nested under attributes
  const raw: unknown[] = json.data ?? json;
  // Narrow each entry without `any`: treat it as an opaque record and read
  // only the string fields we need.
  return raw.map((entry) => {
    const record = entry as {
      id?: string;
      name?: string;
      label?: string;
      status?: string;
      attributes?: { name?: string; label?: string; status?: string };
    };
    return {
      id: record.id ?? "",
      name: record.name ?? record.attributes?.name ?? "",
      label: record.label ?? record.attributes?.label ?? "",
      status: record.status ?? record.attributes?.status ?? "",
    };
  });
}

/** Create an agent with the given phone number as its name. Returns the agent UUID. */
async function createAgent(phoneNumber: string): Promise<string> {
  const res = await governanceFetch("/v1/agents", {
    method: "POST",
    body: JSON.stringify({
      label: phoneNumber,
      name: phoneNumber,
      description: `Website builder user ${phoneNumber}`,
      status: "active",
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Create agent failed (${res.status}): ${text}`);
  }
  const json = await res.json();
  return json.id;
}

// ── Spending Rules ──

interface RuleRecord {
  id: string;
  name: string;
  [key: string]: unknown;
}

/** List all spending rules for the current tenant. */
async function listSpendingRules(): Promise<RuleRecord[]> {
  const res = await governanceFetch("/v1/spending-rules", { method: "GET" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`List spending rules failed (${res.status}): ${text}`);
  }
  const json = await res.json();
  const raw: unknown[] = json.data ?? json;
  // Narrow each entry without `any` (see listAgents for the same pattern).
  return raw.map((entry) => {
    const record = entry as {
      id?: string;
      name?: string;
      attributes?: { name?: string };
    };
    return {
      id: record.id ?? "",
      name: record.name ?? record.attributes?.name ?? "",
    };
  });
}

/** Create a $1/30-day rolling spending rule bound to the given agent. */
async function createSpendingRule(
  agentId: string,
  phoneNumber: string
): Promise<void> {
  const res = await governanceFetch("/v1/spending-rules", {
    method: "POST",
    body: JSON.stringify({
      name: `Monthly limit for ${phoneNumber}`,
      ruleType: "usage_limit",
      resolutionStrategy: "automatic",
      agentIds: [agentId],
      parameters: [
        {
          parameterName: "Monthly spend cap",
          limitValue: "1.00",
          measurementType: "sum_payment_amount",
          intervalValue: 30,
          intervalUnit: "days",
          isRolling: true,
          groupBy: ["agent"],
          measurementScope: "all",
          description: "$1/month rolling limit",
        },
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Create spending rule failed (${res.status}): ${text}`);
  }
}

// ── Public API ──

// In-memory cache of phone numbers we've confirmed have agent + rule.
// Avoids hitting the governance API on every chat message.
// Bounded: without a cap, arbitrary client-supplied phone numbers could grow
// this set without limit. Cleared wholesale when the cap is exceeded — a
// false negative only costs one extra governance API lookup.
const MAX_CONFIRMED_PHONES = 1000;
const confirmedPhones = new Set<string>();

function cacheConfirmedPhone(phoneNumber: string): void {
  if (confirmedPhones.size >= MAX_CONFIRMED_PHONES) confirmedPhones.clear();
  confirmedPhones.add(phoneNumber);
}

/**
 * Validate that a registered agent AND spending rule exist for this phone number.
 * Read-only — never creates anything. Used as a gate in the API route.
 *
 * Returns true if the phone number has both an agent and a spending rule.
 * Returns false if either is missing (user needs to verify first).
 * Throws on API errors (caller should handle as 500).
 */
export async function validateAgentAndRule(
  phoneNumber: string
): Promise<boolean> {
  if (confirmedPhones.has(phoneNumber)) return true;

  const agents = await listAgents();
  const agent = agents.find((a) => a.name === phoneNumber);
  if (!agent) return false;

  const rules = await listSpendingRules();
  const hasRule = rules.some(
    (r) => r.name === `Monthly limit for ${phoneNumber}`
  );
  if (!hasRule) return false;

  cacheConfirmedPhone(phoneNumber);
  return true;
}

/**
 * Create an agent + spending rule for a newly verified phone number.
 * Called only from check_verification after successful phone verification.
 *
 * Handles edge cases:
 * - Agent may already exist implicitly (from SDK agentName usage) — reuses it
 * - Rule may already exist — skips creation
 *
 * Throws on failure — caller is responsible for retries.
 */
export async function registerAgentWithSpendingRule(
  phoneNumber: string
): Promise<void> {
  const agents = await listAgents();
  let agent = agents.find((a) => a.name === phoneNumber);

  let agentId: string;
  if (agent) {
    agentId = agent.id;
  } else {
    // Create agent (may race with implicit creation — handle duplicate name)
    try {
      agentId = await createAgent(phoneNumber);
    } catch (err) {
      const refreshed = await listAgents();
      const found = refreshed.find((a) => a.name === phoneNumber);
      if (!found) throw err;
      agentId = found.id;
    }
  }

  // Check if rule already exists before creating
  const rules = await listSpendingRules();
  const hasRule = rules.some(
    (r) => r.name === `Monthly limit for ${phoneNumber}`
  );
  if (!hasRule) {
    await createSpendingRule(agentId, phoneNumber);
  }

  cacheConfirmedPhone(phoneNumber);
}
