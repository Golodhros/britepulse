import type { ReactNode } from 'react';
import { copy } from '../../copy.js';

export function Shell({
  children,
  onFileSelect,
}: {
  children: ReactNode;
  onFileSelect: (file: File) => void;
}) {
  return (
    <main className="mx-auto max-w-6xl space-y-7 px-5 py-10 sm:px-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{copy.app.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{copy.app.title}</h1>
          <p className="mt-2 text-muted-foreground">{copy.app.description}</p>
        </div>
        <label className="inline-flex cursor-pointer items-center rounded-md border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#267b68]">
          <span>{copy.app.open}</span>
          <input
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onFileSelect(file);
            }}
          />
        </label>
      </header>
      {children}
      <footer className="text-sm text-muted-foreground">{copy.app.footer}</footer>
    </main>
  );
}
