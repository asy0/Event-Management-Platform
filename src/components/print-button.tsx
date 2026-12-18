"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground print:hidden"
    >
      Drucken
    </button>
  );
}
