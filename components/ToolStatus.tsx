import type { ToolStatusProps } from "@/types";

const TOOL_DISPLAY: Record<
  string,
  { running: string; complete: string; error: string; icon: string }
> = {
  search_web: {
    running: "Searching the web",
    complete: "Search complete",
    error: "Search failed",
    icon: "\uD83D\uDD0D",
  },
  generate_image: {
    running: "Generating image",
    complete: "Image generated",
    error: "Image generation failed",
    icon: "\uD83C\uDFA8",
  },
  verify_phone: {
    running: "Sending verification code",
    complete: "Code sent",
    error: "Failed to send code",
    icon: "\uD83D\uDCF1",
  },
  check_verification: {
    running: "Checking verification code",
    complete: "Verified",
    error: "Verification failed",
    icon: "\u2705",
  },
  request_phone_number: {
    running: "Requesting phone number",
    complete: "Phone number received",
    error: "Request failed",
    icon: "\uD83D\uDCF1",
  },
  build_website: {
    running: "Building your website",
    complete: "Website built",
    error: "Build failed",
    icon: "\uD83D\uDEE0\uFE0F",
  },
};

function getDisplayText(tool: string, status: ToolStatusProps["status"]): string {
  const info = TOOL_DISPLAY[tool];
  if (!info) return tool;
  if (status === "running") return info.running;
  if (status === "complete") return info.complete;
  if (status === "error") return info.error;
  return info.running;
}

function getIcon(tool: string): string {
  return TOOL_DISPLAY[tool]?.icon ?? "\u2699\uFE0F";
}

export default function ToolStatus({ tool, status, message }: ToolStatusProps) {
  const displayText = getDisplayText(tool, status);
  const icon = getIcon(tool);

  return (
    <div className="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-1.5 text-xs text-gray-600">
      <span>{icon}</span>
      {status === "running" && (
        <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500" />
      )}
      {status === "complete" && (
        <span className="text-green-500">&#10003;</span>
      )}
      {status === "error" && <span className="text-red-500">&#10007;</span>}
      {status === "needs_input" && (
        <span className="text-yellow-500">&#9679;</span>
      )}
      <span className="font-medium">{displayText}</span>
      {message && status === "running" && (
        <span className="text-gray-400">&mdash; {message}</span>
      )}
      {message && status === "error" && (
        <span className="text-red-400">&mdash; {message}</span>
      )}
    </div>
  );
}
