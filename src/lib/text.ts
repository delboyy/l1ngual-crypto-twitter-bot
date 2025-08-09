export function clampText(input: string, max: number): string {
  if (input.length <= max) return input;
  const truncated = input.slice(0, Math.max(0, max - 1));
  const lastSpace = truncated.lastIndexOf(" ");
  const result = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return `${result}…`;
}

export function firstSentence(text: string): string {
  const match = text.match(/[^.!?]+[.!?]/);
  return match ? match[0].trim() : (text.split("\n")[0]?.trim() ?? text.trim());
}
