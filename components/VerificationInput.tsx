"use client";

import { useState, useEffect } from "react";
import type { VerificationInputProps } from "@/types";

/**
 * Format a phone number for display.
 * E.164 "+12605551234" → "+1 (260) 555-1234"
 */
function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone; // fallback: return as-is
}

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
          Code sent to {formatPhone(state.phoneNumber)}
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
  // Format as user types: "+1 (415) 555-1234"
  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    let digits = e.target.value.replace(/\D/g, "");
    // Auto-prepend country code 1 if they start typing area code
    if (digits.length > 0 && !digits.startsWith("1") && digits.length <= 10) {
      digits = "1" + digits;
    }
    // Format progressively
    let formatted = "+";
    if (digits.length > 0) formatted += digits.slice(0, 1);
    if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
    if (digits.length > 4) formatted += ") " + digits.slice(4, 7);
    if (digits.length > 7) formatted += "-" + digits.slice(7, 11);
    setValue(formatted);
  }

  // Extract raw E.164 for submission
  function getRawPhone(): string {
    return "+" + value.replace(/\D/g, "");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim() || isSubmitting) return;
        setIsSubmitting(true);
        onSubmit(getRawPhone());
        setValue("");
      }}
      className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4"
    >
      <label className="text-xs text-gray-500">
        Enter your phone number to get started
      </label>
      <div className="flex gap-2">
        <input
          type="tel"
          placeholder="+1 (415) 555-1234"
          value={value}
          onChange={handlePhoneChange}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          autoFocus
          disabled={isSubmitting}
        />
        <button
          type="submit"
          disabled={value.replace(/\D/g, "").length < 11 || isSubmitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Sending..." : "Send Code"}
        </button>
      </div>
    </form>
  );
}
