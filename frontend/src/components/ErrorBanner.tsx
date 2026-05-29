'use client';

export default function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  if (!message) return null;

  return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
      <span>{message}</span>
      <button onClick={onDismiss} className="text-red-500 hover:text-red-700 font-bold ml-4">&times;</button>
    </div>
  );
}
