import "server-only";

function read(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Add it to .env (see README).`);
  return value;
}

/** Server-side settings. Importing this file from browser code fails the build. */
export const env = {
  supabaseUrl: () => read("NEXT_PUBLIC_SUPABASE_URL"),
  supabasePublishableKey: () => read("NEXT_Publishable_key"),
  supabaseSecretKey: () => read("SUPABASE_Secret_key"),
  imagekitUrl: () => read("NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT").replace(/\/$/, ""),
  imagekitPrivateKey: () => read("IMAGEKIT_PRIVATE_KEY"),
};
