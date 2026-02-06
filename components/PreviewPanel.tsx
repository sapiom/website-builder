"use client";

import type { PreviewPanelProps } from "@/types";

export default function PreviewPanel({
  html,
  css,
  onExport,
}: PreviewPanelProps) {
  const hasContent = html !== null;

  const srcdoc = hasContent
    ? `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css ?? ""}</style></head>
<body>${html}</body>
</html>`
    : undefined;

  return (
    <div className="flex h-full flex-col bg-gray-50">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          Preview
        </span>
        <button
          onClick={onExport}
          disabled={!hasContent}
          className="rounded bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Export
        </button>
      </div>
      {hasContent ? (
        <iframe
          srcDoc={srcdoc}
          title="Website preview"
          className="flex-1 w-full border-0"
          sandbox="allow-scripts"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
          Your website will appear here
        </div>
      )}
    </div>
  );
}
