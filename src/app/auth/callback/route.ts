import { redirect } from "next/navigation";
import { authClient } from "@/lib/server/auth";

/** Landing point for password reset emails. */
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const failed = !code || (await (await authClient()).auth.exchangeCodeForSession(code)).error;
  redirect(failed ? "/forgot-password?expired=1" : "/reset-password");
}
