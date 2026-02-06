export default function Header() {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      <h1 className="text-lg font-semibold text-gray-900">
        Sapiom Website Builder
      </h1>
      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
        Not verified
      </span>
    </header>
  );
}
