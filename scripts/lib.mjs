import postgres from "postgres";

export function need(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name} in .env`);
    process.exit(1);
  }
  return value;
}

export const connect = () => postgres(need("Direct_connection_str"), { max: 1, connect_timeout: 20, onnotice: () => {} });

/** Print a failure without ever echoing connection details. */
export function fail(error) {
  let text = String(error?.message ?? error);
  for (const name of ["Direct_connection_str", "SUPABASE_Secret_key", "IMAGEKIT_PRIVATE_KEY"]) {
    if (process.env[name]) text = text.replaceAll(process.env[name], `[${name}]`);
  }
  console.error(text);
  process.exitCode = 1;
}
