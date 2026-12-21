export function requestHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set("x-catchup-request", "1");
  return headers;
}
