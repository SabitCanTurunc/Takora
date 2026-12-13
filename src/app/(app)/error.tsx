"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-xl font-semibold mb-2">Bir hata oluştu</h2>
      <p className="text-sm text-zinc-500 mb-4">Bu sayfa yüklenirken sorun yaşandı.</p>
      <button
        onClick={reset}
        className="px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
      >
        Tekrar Dene
      </button>
    </div>
  );
}