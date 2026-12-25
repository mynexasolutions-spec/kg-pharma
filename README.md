# KG Pharma

An online pharmacy store with an admin dashboard. Built with Next.js, with Supabase for the database and sign-in, and ImageKit for pictures.

## Start

```bash
npm install
npm run db:migrate     # creates or updates the database tables
npm run db:seed        # adds sample products and content, only if the store is empty
npm run create-admin   # makes your admin account
npm run dev            # http://localhost:3000
```

Sign in at `/login` with the admin account, then open `/admin`.

## Settings in `.env`

| Name | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address |
| `NEXT_Publishable_key` | Sign-in requests, made by the server |
| `SUPABASE_Secret_key` | Reading and writing the database from the server |
| `Direct_connection_str` | Only the `db:` scripts |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Start of every picture address |
| `IMAGEKIT_PRIVATE_KEY` | Uploading and deleting pictures from the server |

`.env` is ignored by git. Add the same names in your hosting provider's settings when you deploy.

**Keep keys out of the browser.** Two of the names start with `NEXT_PUBLIC_`, and Next.js copies a variable like that into the browser as soon as browser code mentions it. Nothing here does: all of them are read in `src/lib/server/env.ts`, and importing that file from browser code stops the build.

## Admin dashboard

| Page | What you can do |
| --- | --- |
| Overview | Sales, orders to pack, low stock, best sellers |
| Orders | Search, change status, mark as paid, cancel (puts stock back) |
| Products, Categories | Add, edit, hide, delete, upload pictures |
| Promo Codes | Percentage codes with limits, minimum order and last day |
| Customers | Search, give or remove admin access |
| Product Reviews | Publish, hide or delete what buyers write |
| Messages | Contact form inbox |
| Home and Settings | Contact details, delivery fee, cities, home page text and pictures |
| Brands, Home Page Reviews, FAQ, Pages | The rest of the site's content |

Changes show in the store straight away. Changes made directly in Supabase show within about a minute.

## How it fits together

- `src/app/(store)`: the shop. `src/app/admin`: the dashboard. `src/app/api`: cart, prices, search and session.
- `src/lib/server`: database, sign-in and ImageKit code that only runs on the server.
- `src/lib/actions`: everything a form or button can change. Every admin action checks for an admin first.
- `src/lib/admin-resources.ts`: the fields in each dashboard form. Add a column in a new migration, then add its field here.
- `supabase/migrations`: the database. Never edit one that has been applied; add a new numbered file.

Prices, discounts, delivery and stock are worked out in the database when an order is placed. The browser only sends product ids and quantities. Row level security is on for every table with no public access.

## Before you open the store

- [ ] Check the opening hours, delivery cities and delivery times. They are still sample values.
- [ ] Replace the sample products, pictures and brands with your own.
- [ ] Replace the sample home page reviews, the "50,000+ families" headline and the 98% figure with real ones, or hide them.
- [ ] Remove the sample star ratings (button on the Product Reviews page).
- [ ] Have the privacy, terms and returns pages checked for your country, along with any licence needed to sell medicines.
- [ ] For password reset emails, in Supabase under Authentication: add an SMTP provider, set the Site URL, and add `https://your-domain/auth/callback` to Redirect URLs.

## Not included

- Online payment. Orders are cash on delivery until a payment provider is added.
- Order emails or texts. New orders appear in the dashboard.
- Email confirmation at sign-up. Accounts work straight away.

## Picture credits

The sample photos are from StockSnap under the CC0 licence. The sample product pictures were drawn for this project.
