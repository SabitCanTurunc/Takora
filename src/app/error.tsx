"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">Bir hata oluştu</h2>
        <p className="text-sm text-zinc-500 mb-4">Sayfa yüklenirken sorun yaşandı.</p>
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
        >
          Tekrar Dene
        </button>
      </div>
    </div>
  );
}