export function parsePesoInputToCentavos(value: string): number | null {
  const match = value.trim().match(/^(\d+)(?:\.(\d{0,2}))?$/);

  if (!match) {
    return null;
  }

  const pesos = Number(match[1]);
  const centavos = Number((match[2] ?? "").padEnd(2, "0"));
  const total = pesos * 100 + centavos;

  return Number.isSafeInteger(total) ? total : null;
}

export function formatCentavos(centavos: number): string {
  if (!Number.isSafeInteger(centavos) || centavos < 0) {
    throw new RangeError("Centavos must be a non-negative safe integer.");
  }

  const pesos = Math.floor(centavos / 100);
  const remainder = String(centavos % 100).padStart(2, "0");

  return `₱${pesos.toLocaleString("en-PH")}.${remainder}`;
}

export function formatPesoInput(centavos: number): string {
  if (!Number.isSafeInteger(centavos) || centavos < 0) {
    throw new RangeError("Centavos must be a non-negative safe integer.");
  }

  const pesos = Math.floor(centavos / 100);
  const remainder = String(centavos % 100).padStart(2, "0");

  return `${pesos}.${remainder}`;
}
