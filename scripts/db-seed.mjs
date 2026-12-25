// Fills an empty store with sample content and uploads its images to ImageKit.
// Does nothing if the store already has products or settings.
import { readdir, readFile } from "node:fs/promises";
import { connect, fail, need } from "./lib.mjs";

const folder = new URL("./seed-images/", import.meta.url);
const data = JSON.parse(await readFile(new URL("./seed-data.json", import.meta.url), "utf8"));
const auth = `Basic ${Buffer.from(`${need("IMAGEKIT_PRIVATE_KEY")}:`).toString("base64")}`;

async function upload(file) {
  const form = new FormData();
  form.append("file", new Blob([await readFile(new URL(file, folder))]), file);
  form.append("fileName", file);
  form.append("folder", "/kg-pharma/sample");
  form.append("useUniqueFileName", "false");
  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", headers: { Authorization: auth }, body: form });
  const body = await response.json();
  if (!response.ok) throw new Error(`ImageKit could not take ${file}: ${body.message}`);
  return [file, { url: body.url, fileId: body.fileId }];
}

const sql = connect();
try {
  const [{ used }] = await sql`select exists (select 1 from products) or exists (select 1 from settings) as used`;
  if (used) {
    console.log("The store already has content, so nothing was changed.");
  } else {
    const files = await readdir(folder);
    const images = new Map();
    for (let i = 0; i < files.length; i += 8) for (const [k, v] of await Promise.all(files.slice(i, i + 8).map(upload))) images.set(k, v);
    console.log(`Uploaded ${images.size} images.`);
    // "@name" in the seed data stands for an uploaded image.
    const fill = (v) => (typeof v === "string" && v.startsWith("@") ? images.get(`${v.slice(1)}.webp`) : Array.isArray(v) ? v.map(fill) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v);
    const seed = fill(data);
    await sql.begin(async (tx) => {
      const json = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k === "image" || k === "images" ? tx.json(v) : v]));
      const ids = new Map((await tx`insert into categories ${tx(seed.categories.map(json))} returning id, slug`).map((c) => [c.slug, c.id]));
      await tx`insert into products ${tx(seed.products.map(({ category, ...p }) => json({ ...p, category_id: ids.get(category) })))}`;
      for (const table of ["brands", "testimonials", "faqs", "pages", "promo_codes"]) await tx`insert into ${tx(table)} ${tx(seed[table].map(json))}`;
      await tx`insert into settings (data) values (${tx.json(seed.settings)})`;
    });
    console.log(`Added ${seed.products.length} products and the site content.`);
  }
} catch (error) {
  fail(error);
} finally {
  await sql.end();
}
