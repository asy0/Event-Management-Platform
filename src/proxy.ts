import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CSRF_COOKIE, newCsrfToken } from "@/lib/csrf";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (!request.cookies.get(CSRF_COOKIE)?.value) {
    const forwarded = request.headers.get("x-forwarded-proto");
    const secure = forwarded
      ? forwarded.split(",")[0]?.trim() === "https"
      : request.nextUrl.protocol === "https:";
    response.cookies.set(CSRF_COOKIE, newCsrfToken(), {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
      secure,
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
