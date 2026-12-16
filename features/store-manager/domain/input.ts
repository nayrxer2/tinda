export function parseWholeNumber(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function parsePositiveWholeNumber(value: string): number | null {
  const number = parseWholeNumber(value);
  return number !== null && number > 0 ? number : null;
}
