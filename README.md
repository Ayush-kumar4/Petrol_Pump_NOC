# Petrolpumpnoc.in landing page

A landing page that sells one PDF guide. The PDF, topic, price and page text can all be changed from a private form at `/admin`, without touching code.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.13 or newer.

**On Windows:** double-click `start-windows.bat`. The first time, it installs everything and asks you to choose your admin password. After that, it just starts the site.

**Anywhere else:**

```bash
npm install
npm run setup     # choose your admin password
npm run dev       # open http://localhost:3000
```

Then sign in at http://localhost:3000/admin and upload the PDF.

## Connect Razorpay

1. In the Razorpay Dashboard, switch to **Test mode** and create an API key.
2. Put the key ID and secret in `.env.local`, then restart the site.
3. Add a webhook for `https://your-domain/api/razorpay/webhook` with the events `payment.captured` and `refund.processed`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Make a test purchase from start to finish.
5. For real sales, use live keys and turn on **Allow real purchases** in `/admin`.

## Put it online

The site keeps its database and PDFs in `DATA_DIR`, so the host needs **Node.js and a permanent disk** (a VPS, or a Railway or Render service with a volume). Vercel and Netlify do not keep files between requests, so they will not work without changing `lib/store.ts`.

```bash
npm ci && npm run build && npm start
```

Set the values from `.env.example` on the host, serve the site over HTTPS, and back up `DATA_DIR`. If a proxy sits in front of the site, it must pass on the original `Host` header.

## Keep private

This repository is public. Never commit `.env.local`, the `data` folder or the paid PDF. `.gitignore` already leaves them out.

## Tests

```bash
npm run build && npm test
```

The tests use a stand-in for Razorpay, so they need no keys and charge nothing.

## Where things are

| Path | What it does |
| --- | --- |
| `app/page.tsx` | The landing page |
| `app/admin` | The private form |
| `app/api` | Checkout, webhook and settings |
| `lib/content.ts` | Starting text and the rules for each field |
| `lib/store.ts` | Database and private files |
| `components/book-world.tsx` | The 3D guide |
| `public/assets` | Hero images, founder photo, logo and cover |

## Credits

Based on the structure of the **Offcut** template from [ln-dev7/landing-pages](https://github.com/ln-dev7/landing-pages), MIT licence (see `LICENSE-TEMPLATE.txt`). Typeface: Manrope, SIL Open Font License. The petrol pump scene was made with Google Flow.
