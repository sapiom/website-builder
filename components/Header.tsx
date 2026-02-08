import type { StoredSession } from "@/types";

function maskPhone(phone: string): string {
  if (phone.length <= 4) return phone;
  return phone.slice(0, 2) + "***" + phone.slice(-4);
}

interface HeaderProps {
  session: StoredSession | null;
  onAboutClick: () => void;
}

export default function Header({ session, onAboutClick }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      <h1 className="text-lg font-semibold text-gray-900">
        Sapiom Website Builder
      </h1>
      <div className="flex items-center gap-3">
        <button
          onClick={onAboutClick}
          className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          How it works
        </button>
        <span className="text-gray-300">|</span>
        <a
          href="https://app.sapiom.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          Sign up for Sapiom
        </a>
        {session ? (
          <span className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
            <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
            {maskPhone(session.phoneNumber)}
          </span>
        ) : (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
            Not verified
          </span>
        )}
      </div>
    </header>
  );
}
