export default function Footer() {
  return (
    <footer className="flex items-center justify-center border-t border-gray-200 bg-white px-6 py-2">
      <span className="text-xs text-gray-400">
        Powered by{" "}
        <a
          href="https://sapiom.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-500 underline underline-offset-2 hover:text-gray-700 transition-colors"
        >
          Sapiom
        </a>
      </span>
    </footer>
  );
}
