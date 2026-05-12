import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Routes that do NOT require authentication
const publicRoutes = ["/", "/login", "/register"];

const secretKey = process.env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secretKey);

async function verifySession(session: string | undefined) {
    if (!session) return null;
    try {
        const { payload } = await jwtVerify(session, encodedKey, {
            algorithms: ["HS256"],
        });
        return payload;
    } catch (error) {
        console.log(error);
        return null;
    }
}

export async function middleware(req: NextRequest) {
    const path = req.nextUrl.pathname;
    const isPublicRoute = publicRoutes.includes(path);

    // Check for session cookie
    const cookie = req.cookies.get("session")?.value;
    const session = await verifySession(cookie);

    // 1. If on private route and NOT logged in, redirect to login
    if (!isPublicRoute && !session) {
        return NextResponse.redirect(new URL("/login", req.nextUrl));
    }

    // 2. If on Auth route (login/register) AND logged in, redirect to dashboard
    if (isPublicRoute && session && path !== "/") {
        return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
