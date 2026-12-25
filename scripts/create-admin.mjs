// Creates an admin, or makes an existing account an admin.
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";
import { fail, need } from "./lib.mjs";

const input = createInterface({ input: process.stdin, output: process.stdout });
try {
  const supabase = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_Secret_key"), { auth: { persistSession: false } });
  const email = (await input.question("Admin email: ")).trim().toLowerCase();
  const { data: existing, error } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (error) throw error;
  let id = existing?.id;
  if (!id) {
    const name = (await input.question("Name: ")).trim();
    const password = await input.question("Password (at least 10 characters): ");
    if (password.length < 10) throw new Error("That password is too short.");
    const created = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
    if (created.error) throw created.error;
    id = created.data.user.id;
  }
  const { error: failed } = await supabase.from("profiles").update({ role: "admin" }).eq("id", id);
  if (failed) throw failed;
  console.log(`${email} is now an admin. Sign in at /login, then open /admin.`);
} catch (error) {
  fail(error);
} finally {
  input.close();
}
