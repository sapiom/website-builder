"use client";

import { useEffect } from "react";

interface AboutPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function AboutPanel({ open, onClose }: AboutPanelProps) {
  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-white shadow-xl overflow-y-auto animate-slide-in-right">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            How This Works
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-6 text-sm text-gray-700 leading-relaxed">
          {/* Intro */}
          <section>
            <p>
              This app builds websites from natural language descriptions. You
              describe what you want, and an AI orchestrates multiple paid
              services to generate it &mdash; all through a single API key from{" "}
              <a
                href="https://sapiom.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline underline-offset-2"
              >
                Sapiom
              </a>
              .
            </p>
          </section>

          {/* What is Sapiom */}
          <section>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              What is Sapiom?
            </h3>
            <p>
              Sapiom gives AI agents access to paid services (AI models, search,
              image generation, phone verification, and more) with pay-per-use
              pricing and built-in spending controls. Instead of signing up for
              each service individually, your agent uses one API key and Sapiom
              handles billing, authentication, and governance.
            </p>
          </section>

          {/* Services used */}
          <section>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Services Powering This Demo
            </h3>
            <div className="space-y-2">
              <ServiceRow
                name="OpenRouter"
                desc="AI model inference (Claude) that orchestrates the build and writes the code"
              />
              <ServiceRow
                name="Prelude"
                desc="Phone verification to identify users and establish sessions"
              />
              <ServiceRow
                name="Linkup"
                desc="Web search for content, inspiration, and real-world data"
              />
              <ServiceRow
                name="FAL"
                desc="Image generation for hero images, logos, and backgrounds"
              />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              All four services are called through a single Sapiom API key.
            </p>
          </section>

          {/* How it works */}
          <section>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              How a Website Gets Built
            </h3>
            <ol className="space-y-2 list-decimal list-inside text-gray-600">
              <li>
                You describe a website in plain English
              </li>
              <li>
                The AI model decides which tools to call &mdash; search the web
                for content, generate images, or go straight to code
              </li>
              <li>
                Each tool call goes through Sapiom to the real service provider
                and streams results back
              </li>
              <li>
                The model uses tool results to write complete HTML/CSS and
                delivers a live preview
              </li>
            </ol>
            <p className="mt-2 text-xs text-gray-500">
              The entire loop (model &rarr; tools &rarr; model &rarr; output) happens
              server-side with results streamed to you in real time.
            </p>
          </section>

          {/* Auth & Identity */}
          <section>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Identity & Spending Limits
            </h3>
            <p>
              Before building, you verify your phone number via SMS. This does
              two things:
            </p>
            <ul className="mt-2 space-y-1 list-disc list-inside text-gray-600">
              <li>
                Establishes your identity so usage is tracked per person
              </li>
              <li>
                Creates a spending rule ($1/month limit) so no single user can
                run up costs
              </li>
            </ul>
            <p className="mt-2">
              Sapiom enforces these limits at the transaction level &mdash; if
              your agent tries to exceed a rule, the request is blocked before
              it reaches the service provider.
            </p>
          </section>

          {/* What it demonstrates */}
          <section>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              What This Demonstrates
            </h3>
            <ul className="space-y-1 list-disc list-inside text-gray-600">
              <li>
                <span className="text-gray-700 font-medium">Multi-service orchestration</span>{" "}
                &mdash; one agent using four different paid services
              </li>
              <li>
                <span className="text-gray-700 font-medium">Single API key</span>{" "}
                &mdash; no vendor accounts to manage
              </li>
              <li>
                <span className="text-gray-700 font-medium">Identity-gated access</span>{" "}
                &mdash; phone verification before any spending
              </li>
              <li>
                <span className="text-gray-700 font-medium">Per-user spending limits</span>{" "}
                &mdash; governance rules enforced automatically
              </li>
              <li>
                <span className="text-gray-700 font-medium">Real-time streaming</span>{" "}
                &mdash; tool status and results streamed via SSE
              </li>
            </ul>
          </section>

          {/* CTA */}
          <section className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-600">
              Want to build something like this?{" "}
              <a
                href="https://app.sapiom.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline underline-offset-2 font-medium"
              >
                Sign up for Sapiom
              </a>{" "}
              and get your API key. Check out the{" "}
              <a
                href="https://docs.sapiom.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline underline-offset-2 font-medium"
              >
                documentation
              </a>{" "}
              to get started.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function ServiceRow({ name, desc }: { name: string; desc: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 inline-block h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
      <p>
        <span className="font-medium text-gray-900">{name}</span>{" "}
        <span className="text-gray-500">&mdash;</span> {desc}
      </p>
    </div>
  );
}
