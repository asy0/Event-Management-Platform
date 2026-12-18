const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function normalizeText(
  value: unknown,
  min: number,
  max: number,
): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length < min || text.length > max) return null;
  if (/[\u0000-\u001f]/.test(text)) return null;
  return text;
}

export function normalizeMultiline(
  value: unknown,
  min: number,
  max: number,
): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (text.length < min || text.length > max) return null;
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) return null;
  return text;
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 255) return null;
  if (!EMAIL.test(email)) return null;
  return email;
}

export function passwordIssue(password: unknown): string | null {
  if (typeof password !== "string" || password.length === 0) {
    return "Ein Passwort wird benötigt.";
  }
  if (password.length < 10) {
    return "Das Passwort braucht mindestens 10 Zeichen.";
  }
  if (new TextEncoder().encode(password).length > 72) {
    return "Das Passwort ist zu lang.";
  }
  if (!/\p{L}/u.test(password) || !/\p{N}/u.test(password)) {
    return "Das Passwort braucht mindestens einen Buchstaben und eine Ziffer.";
  }
  return null;
}

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

export function likeContains(raw: string): string {
  const escaped = raw.replace(/[\\%_]/g, (char) => `\\${char}`);
  return `%${escaped}%`;
}

export function normalizeHttpsUrl(
  value: unknown,
  label = "Die Adresse",
): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new Error(`${label} braucht eine https-Adresse.`);
  }
  const url = value.trim();
  if (url.length < 12 || url.length > 500 || !/^https:\/\//i.test(url)) {
    throw new Error(`${label} braucht eine https-Adresse mit 12 bis 500 Zeichen.`);
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      throw new Error(`${label} braucht https.`);
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith(label)) throw error;
    throw new Error(`${label} ist keine gültige Adresse.`);
  }
  return url;
}
