import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { PROTECTED_ROUTES } from "@/lib/constants";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

  if (!isProtected) return NextResponse.next();

  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/create-ride/:path*",
    "/find-ride/:path*",
    "/ride-requests/:path*",
    "/wallet/:path*",
    "/ride-history/:path*",
  ],
};
