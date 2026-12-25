import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/lib/server/auth";
import { env } from "@/lib/server/env";

/** Keeps sign-in cookies fresh. Permission checks happen in the pages and actions themselves. */
export async function proxy(request: NextRequest) {
  if (!request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, { ...options, ...cookieOptions });
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = { matcher: ["/api/:path*", "/account/:path*", "/admin/:path*", "/order/:path*", "/reset-password"] };
