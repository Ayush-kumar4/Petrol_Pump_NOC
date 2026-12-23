# Petrolpumpnoc.in landing page

A landing page in English and Hindi that sells a guide made of one or more files (PDF, Excel and others). The files, topic, price and page text in both languages can all be changed from a private form at `/admin`, without touching code.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.13 or newer. You do not need to install PostgreSQL: the site runs its own private copy, kept in the `data` folder.

**On Windows**, double-click these files:

| File | What it does |
| --- | --- |
| `start-windows.bat` | Starts PostgreSQL and the site. Keep its window open. |
| `set-admin-password.bat` | Sets the password for the private form. |
| `connect-razorpay-and-email.bat` | Saves and tests your Razorpay keys and the email account that sends the files. |

Restart the site after using the second or third file.

**Anywhere else:**

```bash
npm install
npm run setup     # choose your admin password
npm run connect   # Razorpay and email
npm run dev       # open http://localhost:3000
```

Then sign in at http://localhost:3000/admin and upload your files.

## Razorpay

1. In the Razorpay Dashboard, switch to **Test mode**, open **Account & Settings > API keys** and generate a key.
2. Run `connect-razorpay-and-email.bat` and paste the key ID and secret there.
3. Restart the site and make a test purchase. Choose **Netbanking**, pick any bank and press **Success** on Razorpay's practice page. Do not test with a UPI ID: `success@razorpay` is now rejected as invalid, because [paying by typing a UPI ID ended on 28 February 2026](https://razorpay.com/docs/payments/payment-methods/upi/faqs).
4. Once the site is hosted, add a webhook for `https://your-domain/api/razorpay/webhook` with the events `payment.captured` and `refund.processed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. Until then, the site asks Razorpay itself about unfinished orders.
5. For real sales, use live keys and turn on **Allow real purchases** in `/admin`.

## Email

Every file is emailed as soon as the payment is confirmed. Each file can be up to 18 MB; larger sets are sent in several emails. If sending fails, the site tries again up to five more times, and you can send it again from **Buyers** in `/admin`. Gmail needs [2-Step Verification and an app password](https://myaccount.google.com/apppasswords), not your normal password.

## Buyer details

PostgreSQL keeps each buyer's name, email, mobile number, guide, amount, payment ID, payment method, payment time and email status. See them under **Buyers** in `/admin`, where you can also download them as a spreadsheet. Card, UPI and bank details never reach this site.

To back up, close the site and copy the whole `data` folder somewhere safe.

## Put it online

The host needs **Node.js and a permanent disk** for the uploaded files (a VPS, or a Railway or Render service with a volume), plus a PostgreSQL database. Set `DATABASE_URL` and the other values from `.env.example` there, serve the site over HTTPS, and set `SITE_IS_LIVE=1` so emails include a download link. Vercel and Netlify do not keep uploaded files, so they will not work as is. If a proxy sits in front of the site, it must pass on the original `Host` header.

```bash
npm ci && npm run build && npm start
```

## Keep private

This repository is public. Never commit `.env.local`, the `data` folder or the files you sell. `.gitignore` already leaves them out.

## Tests

```bash
npm run build && npm test
```

The tests use a temporary PostgreSQL and stand-ins for Razorpay and the email server, so they need no keys, charge nothing and send nothing.

## Where things are

| Path | What it does |
| --- | --- |
| `app/page.tsx` | The landing page |
| `app/admin` | The private form |
| `app/api` | Checkout, webhook and settings |
| `lib/content.ts` | Starting text and the rules for each field |
| `lib/store.ts` | PostgreSQL tables and private files |
| `lib/mail.ts` | The email with the files |
| `lib/files.ts` | Which file types can be sold |
| `scripts/start.mjs` | Starts PostgreSQL, then the site |
| `components/book.tsx`, `components/book-world.tsx` | The guide: a light CSS book on phones and tablets, a 3D one on computers |
| `components/forecourt.tsx`, `components/pump.tsx` | The animated petrol pumps, drawn in code |
| `public/assets` | Hero images, founder photo, logo and cover |

## Credits

Based on the structure of the **Offcut** template from [ln-dev7/landing-pages](https://github.com/ln-dev7/landing-pages), MIT licence (see `LICENSE-TEMPLATE.txt`). Typefaces: Marcellus, Figtree, Yatra One and Mukta, SIL Open Font License. The petrol pump scene was made with Google Flow.
