function csrfToken(): string {
  if (typeof document === "undefined") return "";
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith("catchup_csrf=")) {
      return decodeURIComponent(trimmed.slice("catchup_csrf=".length));
    }
  }
  return "";
}

export function requestHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set("x-catchup-request", "1");
  const token = csrfToken();
  if (token) headers.set("x-catchup-csrf", token);
  return headers;
}
