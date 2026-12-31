export function normalizeHeaders(rawHeaders: unknown): Record<string, string> {
  if (!rawHeaders || typeof rawHeaders !== 'object') {
    return {};
  }
  return Object.fromEntries(
    Object.entries(rawHeaders as Record<string, unknown>)
      .filter(([, value]) => value !== undefined && value !== null && value !== false)
      .map(([key, value]) => [
        key.toLowerCase(),
        Array.isArray(value) ? value.map(String).join(', ') : String(value),
      ]),
  );
}
