"use client";

import type { StoredSite } from "@/types";

interface SiteHistoryProps {
  sites: StoredSite[];
  onLoad: (site: StoredSite) => void;
  onDelete: (id: string) => void;
}

export default function SiteHistory({ sites, onLoad, onDelete }: SiteHistoryProps) {
  return (
    <div className="border-t border-gray-200 bg-white">
      <div className="px-4 py-2">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          History
        </span>
      </div>
      <ul className="max-h-40 overflow-y-auto">
        {[...sites].reverse().map((site) => (
          <li
            key={site.id}
            className="flex items-center justify-between gap-2 px-4 py-1.5 hover:bg-gray-50"
          >
            <button
              onClick={() => onLoad(site)}
              className="min-w-0 flex-1 truncate text-left text-xs text-gray-700 hover:text-gray-900"
              title={site.prompt}
            >
              {site.prompt}
            </button>
            <span className="shrink-0 text-[10px] text-gray-400">
              {new Date(site.createdAt).toLocaleDateString()}
            </span>
            <button
              onClick={() => onDelete(site.id)}
              className="shrink-0 text-xs text-gray-400 hover:text-red-500"
              title="Delete"
            >
              &times;
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
