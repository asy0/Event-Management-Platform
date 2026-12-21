const KEY_SHAPE = /^[A-Za-z0-9:._-]{1,80}$/;

export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const realIp = req.headers.get("x-real-ip")?.trim() ?? "";
  const candidate = forwarded || realIp || "unknown";
  return KEY_SHAPE.test(candidate) ? candidate : "unknown";
}
