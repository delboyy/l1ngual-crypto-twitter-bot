/* Simple structured logger */
export function logJson(label: string, payload: unknown): void {
  // eslint-disable-next-line no-console
  console.log(JSON.stringify({ label, payload, at: new Date().toISOString() }));
}
