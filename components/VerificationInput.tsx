"use client";

import { useState, useEffect } from "react";
import type { VerificationInputProps } from "@/types";

export default function VerificationInput({
  state,
  onSubmit,
}: VerificationInputProps) {
  const [value, setValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset submitting state when verification state changes (e.g., error retry)
  useEffect(() => {
    setIsSubmitting(false);
  }, [state]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim() || isSubmitting) return;
    setIsSubmitting(true);
    onSubmit(value.trim());
    setValue("");
  }

  if (state.step === "verified") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
        <span>&#10003;</span>
        <span>Phone verified successfully</span>
      </div>
    );
  }

  if (state.step === "code") {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4">
        <label className="text-xs text-gray-500">
          Code sent to {state.phoneNumber}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            autoFocus
            disabled={isSubmitting}
          />
          <button
            type="submit"
            disabled={value.length < 6 || isSubmitting}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Verifying..." : "Verify"}
          </button>
        </div>
      </form>
    );
  }

  // step === "phone"
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4">
      <label className="text-xs text-gray-500">
        Enter your phone number to get started
      </label>
      <div className="flex gap-2">
        <input
          type="tel"
          placeholder="+14155551234"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          autoFocus
          disabled={isSubmitting}
        />
        <button
          type="submit"
          disabled={!value.trim() || isSubmitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Sending..." : "Send Code"}
        </button>
      </div>
    </form>
  );
}
