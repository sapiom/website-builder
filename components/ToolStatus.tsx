import type { ToolStatusProps } from "@/types";

export default function ToolStatus({ tool, status, message }: ToolStatusProps) {
  return (
    <div className="flex items-center gap-2 rounded bg-gray-50 px-3 py-1.5 text-xs text-gray-600">
      {status === "running" && (
        <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500" />
      )}
      {status === "complete" && (
        <span className="text-green-500">&#10003;</span>
      )}
      {status === "error" && (
        <span className="text-red-500">&#10007;</span>
      )}
      {status === "needs_input" && (
        <span className="text-yellow-500">&#9679;</span>
      )}
      <span className="font-medium">{tool}</span>
      {message && <span className="text-gray-400">— {message}</span>}
    </div>
  );
}
