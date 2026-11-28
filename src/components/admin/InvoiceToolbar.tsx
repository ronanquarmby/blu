"use client";

export function InvoiceToolbar() {
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg bg-[#08546C] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#064456]"
      >
        Download / Print PDF
      </button>
      <button
        type="button"
        onClick={() => window.history.back()}
        className="rounded-lg border border-[#c9cccf] bg-white px-3.5 py-2 text-sm hover:bg-[#f6f6f7]"
      >
        Back
      </button>
    </div>
  );
}
