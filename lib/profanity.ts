const BANNED_WORDS = ["damn", "shit", "bitch", "asshole", "bastard"];

export function sanitizeProfanity(input: string): string {
  let sanitized = input;

  for (const word of BANNED_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    sanitized = sanitized.replace(regex, "***");
  }

  return sanitized;
}