"use client"

export function PrintButton() {
  function onPrint() {
    try { window.print() } catch {}
  }
  return (
    <button
      type="button"
      onClick={onPrint}
      className="btn btn-primary print:hidden"
      aria-label="Imprimer les slides"
      title="Imprimer les slides"
    >
      Imprimer
    </button>
  )
}

