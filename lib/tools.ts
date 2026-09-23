import type { ToolDefinition, ToolExecutor, ToolContext, StreamEvent } from "@/types";
import { sapiomFetch } from "./sapiom";
import { registerAgentWithSpendingRule } from "./governance";
import {
  recordPendingVerification,
  getPendingPhone,
  recordSession,
} from "./session-store";

// E.164: leading + followed by 8–15 digits. Enforced server-side because the
// value originates from LLM-parsed user input and each send costs real money
// (SMS via Prelude) — malformed numbers must never reach the provider.
const E164_REGEX = /^\+[1-9]\d{7,14}$/;

// ── Tool Definitions (OpenAI function-calling format) ──

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "search_web",
      description:
        "Search the web for information, design inspiration, or content to include in the website",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
          num_results: {
            type: "number",
            description: "Number of results (default 5)",
          },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "request_phone_number",
      description:
        "Prompt the user to enter their phone number for verification. Call this before verify_phone to collect the number.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "verify_phone",
      description:
        "Send a verification code to the user's phone number to establish a session",
      parameters: {
        type: "object",
        properties: {
          phone_number: {
            type: "string",
            description:
              "Phone number in E.164 format (e.g., +14155551234)",
          },
        },
        required: ["phone_number"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_verification",
      description:
        "Verify the code the user entered. Returns session_id on success.",
      parameters: {
        type: "object",
        properties: {
          verification_request_id: {
            type: "string",
            description:
              "The verification request ID returned from verify_phone",
          },
          code: {
            type: "string",
            description: "6-digit verification code entered by the user",
          },
        },
        required: ["verification_request_id", "code"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_image",
      description:
        "Generate an image for the website (hero image, logo, background, etc.)",
      parameters: {
        type: "object",
        properties: {
          prompt: {
            type: "string",
            description: "Image generation prompt",
          },
          aspect_ratio: {
            type: "string",
            enum: ["16:9", "1:1", "9:16"],
            description: "Image aspect ratio (default 16:9)",
          },
        },
        required: ["prompt"],
      },
    },
  },
];

// ── Tool Executors ──

async function searchWeb(
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  context?: ToolContext
): Promise<unknown> {
  const query = args.query as string;
  const numResults = (args.num_results as number) ?? 5;

  emitEvent({
    type: "tool_status",
    tool: "search_web",
    status: "running",
    message: `Searching for "${query}"...`,
  });

  const response = await sapiomFetch("linkup", "/v1/search", {
    method: "POST",
    body: { q: query, depth: "standard", outputType: "sourcedAnswer" },
    agentName: context?.agentName,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Linkup search failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();

  // Trim the result to avoid blowing up the LLM context window.
  // Keep the answer (capped) and just source names/URLs (no snippets).
  const answer = typeof data.answer === "string"
    ? data.answer.slice(0, 2000)
    : data.answer;
  const sources = Array.isArray(data.sources)
    ? data.sources.slice(0, 5).map((s: { name?: string; url?: string }) => ({
        name: s.name,
        url: s.url,
      }))
    : [];
  const truncated = { answer, sources };

  emitEvent({
    type: "tool_status",
    tool: "search_web",
    status: "complete",
  });

  emitEvent({
    type: "tool_result",
    tool: "search_web",
    result: truncated,
  });

  return truncated;
}

async function requestPhoneNumber(
  _args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  _context?: ToolContext
): Promise<unknown> {
  emitEvent({
    type: "tool_status",
    tool: "request_phone_number",
    status: "needs_input",
    message: "Please enter your phone number",
  });

  return {
    needs_input: true,
    step: "phone",
    message: "Please enter your phone number to get started",
  };
}

async function verifyPhone(
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  context?: ToolContext
): Promise<unknown> {
  const phoneNumber = args.phone_number as string;

  // Validate the number before paying for an SMS send.
  if (typeof phoneNumber !== "string" || !E164_REGEX.test(phoneNumber)) {
    emitEvent({
      type: "tool_status",
      tool: "verify_phone",
      status: "error",
      message: "Invalid phone number format",
    });
    return { error: "Phone number must be in E.164 format (e.g., +14155551234)" };
  }

  emitEvent({
    type: "tool_status",
    tool: "verify_phone",
    status: "running",
    message: `Sending verification code to ${phoneNumber}...`,
  });

  const response = await sapiomFetch("prelude", "/verifications", {
    method: "POST",
    body: {
      target: { type: "phone_number", value: phoneNumber },
    },
    agentName: context?.agentName,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(
      `Failed to send verification code (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();

  // Bind the verification request to this phone number server-side so that
  // check_verification can later bind the resulting session to the same
  // number — the client never gets to assert the phone number on its own.
  recordPendingVerification(data.id, phoneNumber);

  emitEvent({
    type: "tool_result",
    tool: "verify_phone",
    result: { verification_request_id: data.id },
  });

  return {
    needs_input: true,
    step: "code",
    verification_request_id: data.id,
    message: `Enter the verification code sent to ${phoneNumber}`,
  };
}

async function checkVerification(
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  context?: ToolContext
): Promise<unknown> {
  const verificationRequestId = args.verification_request_id as string;
  const code = args.code as string;

  emitEvent({
    type: "tool_status",
    tool: "check_verification",
    status: "running",
    message: "Checking verification code...",
  });

  const response = await sapiomFetch("prelude", "/verifications/check", {
    method: "POST",
    body: {
      verificationRequestId,
      code,
    },
    agentName: context?.agentName,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");

    emitEvent({
      type: "tool_status",
      tool: "check_verification",
      status: "error",
      message: "Invalid verification code, try again",
    });

    return { error: `Invalid verification code: ${errorText}` };
  }

  const data = await response.json();

  if (data.status !== "success") {
    emitEvent({
      type: "tool_status",
      tool: "check_verification",
      status: "error",
      message: "Invalid verification code, try again",
    });

    return { error: "Invalid verification code" };
  }

  // Set up agent + spending rule for this phone number.
  // Prefer the phone number bound server-side when the verification request
  // was created — the client-supplied context.agentName is only a fallback.
  const phoneNumber =
    getPendingPhone(verificationRequestId) ?? context?.agentName;
  if (phoneNumber) {
    emitEvent({
      type: "tool_status",
      tool: "check_verification",
      status: "running",
      message: "Setting up spending limits...",
    });

    const MAX_RETRIES = 3;
    let setupSucceeded = false;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        await registerAgentWithSpendingRule(phoneNumber);
        setupSucceeded = true;
        break;
      } catch (err) {
        console.error(`Agent/rule setup attempt ${attempt} failed:`, err);
        if (attempt < MAX_RETRIES) {
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
      }
    }

    if (!setupSucceeded) {
      emitEvent({
        type: "tool_status",
        tool: "check_verification",
        status: "error",
        message: "Failed to set up spending limits. Please try again.",
      });
      return { error: "Failed to set up spending limits after multiple attempts" };
    }
  }

  // Bind the issued session to the verified phone number server-side so the
  // chat route can reject sessionId/phoneNumber pairs it never issued.
  if (phoneNumber) {
    recordSession(data.id, phoneNumber);
  }

  const result = {
    sessionId: data.id,
    verified: true,
  };

  emitEvent({
    type: "tool_status",
    tool: "check_verification",
    status: "complete",
    message: "Phone verified successfully",
  });

  emitEvent({
    type: "tool_result",
    tool: "check_verification",
    result,
  });

  return result;
}

const ASPECT_RATIO_TO_IMAGE_SIZE: Record<string, string> = {
  "16:9": "landscape_16_9",
  "1:1": "square_hd",
  "9:16": "portrait_16_9",
};

async function generateImage(
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  context?: ToolContext
): Promise<unknown> {
  const prompt = args.prompt as string;
  const aspectRatio = (args.aspect_ratio as string) ?? "16:9";
  const imageSize = ASPECT_RATIO_TO_IMAGE_SIZE[aspectRatio] ?? "landscape_16_9";

  emitEvent({
    type: "tool_status",
    tool: "generate_image",
    status: "running",
    message: "Generating image...",
  });

  const response = await sapiomFetch("fal", "/v1/run/fal-ai/flux/dev", {
    method: "POST",
    body: { prompt, image_size: imageSize, num_images: 1 },
    agentName: context?.agentName,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Image generation failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const image = data.images?.[0];

  if (!image?.url) {
    throw new Error("No image URL returned from generation service");
  }

  const result = { url: image.url, width: image.width, height: image.height };

  emitEvent({
    type: "tool_status",
    tool: "generate_image",
    status: "complete",
  });

  emitEvent({
    type: "tool_result",
    tool: "generate_image",
    result,
  });

  return result;
}

export const TOOL_EXECUTORS: Record<string, ToolExecutor> = {
  search_web: searchWeb,
  request_phone_number: requestPhoneNumber,
  verify_phone: verifyPhone,
  check_verification: checkVerification,
  generate_image: generateImage,
};
