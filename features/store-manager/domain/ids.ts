export function createEntityId(prefix: string): string {
  return `${prefix}-${globalThis.crypto.randomUUID()}`;
}
