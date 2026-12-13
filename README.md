# Maison Corinth (Next.js + MySQL)

One Next.js project holds everything: the storefront, the `/admin` panel, the API and the database layer.

## Run it

1. Install Node.js 18+ and MySQL 8.
2. Open `.env` and set your MySQL login (`DB_USER`, `DB_PASSWORD`, `DB_NAME`).
   The database and all tables are **created automatically** on first start, together with a starter catalogue.
3. Install and start:

```bash
npm install
npm run dev          # development  -> http://localhost:3000
# or for production
npm run build
npm start
```

- Website: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin`

## .env

| Key | Meaning |
| --- | --- |
| `ADMIN_PASSWORD` | Password for `/admin`. **Change it before going live.** |
| `SESSION_SECRET` | Long random text used to sign login cookies. **Change it.** |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | MySQL connection (or use one `DATABASE_URL`). |
| `UPLOAD_DIR` | Optional. Where images are stored. Default `./uploads`. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Optional. Razorpay keys can also be entered in Admin → Settings. |

## What the admin can do

- **Dashboard**: new orders, revenue, counts.
- **Orders**: see who ordered what, address, mobile, payment id. Set status (New, Processing, Shipped, Delivered, Cancelled), tracking, notes. WhatsApp / call buttons.
- **Products**: add, edit, delete. Name, category, price, MRP, badge, description, highlights, up to 8 images (drag and drop), colours (each with its own optional photo), the **background colour/gradient behind the mould**, Featured and Visible switches.
- **Categories**: add, edit, delete, optional image. They appear on the website ("Shop by category" and the shop filters).
- **Settings**: phone, WhatsApp number, email, address, working hours (shown across the website), delivery charge and free-delivery limit, room set prices, **Razorpay keys**, **WhatsApp OTP** settings.

## Images

All uploaded images are saved in the **`/uploads`** folder at the project root, never in `public`.
They are served at `/uploads/<file>`. Deleting a product or replacing an image removes the file.
The `public` folder is not used.

## Buying

- **Guest**: name, mobile, address, PIN code, then pay with Razorpay.
- **Login**: mobile number, OTP arrives on WhatsApp, then the saved details are filled in, orders show under "Account".
- Prices are always recalculated on the server from the database. An order is marked paid only after the Razorpay signature is verified on the server (and optionally by the webhook).

## Razorpay

Admin → Settings → Razorpay: paste **Key ID** and **Key secret** (use `rzp_test_...` keys first).
Optional webhook: Razorpay Dashboard → Webhooks → `https://YOUR-DOMAIN/api/razorpay/webhook`, events `payment.captured` and `order.paid`, and put the same secret in Settings.

## WhatsApp OTP (Meta WhatsApp Cloud API)

1. In Meta Business, create a WhatsApp app and an approved **Authentication** message template (one `{{1}}` variable for the code).
2. Admin → Settings → WhatsApp OTP: enter **Phone number ID**, **Permanent access token**, **Template name**, language.
3. Until this is configured, in development the OTP is printed on screen and in the server console (test mode). In production keep "Test mode" switched off.

## Notes

- Hash-based pages inside the storefront (`/#shop`, `/#cart`, `/#checkout`, `/#account`) keep the original animated experience. `/admin` and `/api/*` are normal Next.js routes.
- Storefront files live in `storefront/` (`body.html`, `store.css`, `app.js`). The 3D hero, wall designer and room sets are unchanged.
- Cart is kept in the browser (localStorage); the server re-checks every item and price at checkout.
