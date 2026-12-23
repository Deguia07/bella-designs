# Bella Designs — Frontend Prototype

React + Vite prototype of the Bella Designs wedding-items shop (not Next.js).
Frontend only: accounts, cart, checkout, orders, chat and inquiries are simulated
in the browser (saved in `localStorage`). No payments, orders or messages are sent anywhere.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@belladesigns.ph | admin123 |
| Customer | maria@example.com | maria123 |

New customers can sign up at `/signup`. The admin dashboard is at `/admin`.
Each browser tab keeps its own login, so you can open the website in one tab and the
dashboard in another. Chats, orders and product changes then sync live between them.

## What the admin dashboard does

- **Overview:** sales for the last 14 days, orders to work on, chats needing a reply, best sellers.
- **Orders:** filter and search orders, move each one through
  *Order placed → Confirmed → In production → Shipped (with tracking) → Completed*,
  change payment status, cancel with a reason, add internal notes, message the customer, print.
- **Messages:** inbox of all customer chats. **Bella Assistant** (the AI) can be switched off
  for one chat or for all chats; replying as staff pauses the AI for that chat.
  "Suggest reply" lets the AI draft an answer for you to edit.
- **Products:** edit prices, set availability (Available / Few left / Sold out), mark best sellers,
  hide or show items, add new products, and edit package prices and visibility.
- **Customers, Inquiries** (from the Contact form) and **Settings** (AI on/off, assistant name,
  business hours, a chat box to test the assistant, reset prototype data).

The "AI" is a rule-based assistant that runs in the browser (`src/store/assistant.js`). It answers
prices, delivery, payment and package questions and looks up order status from an order number.
A production version would call a language model from a backend.

## Where to edit

| What | File |
| --- | --- |
| Products & categories | `src/data/products.js` |
| Wedding packages & comparison table | `src/data/packages.js` |
| Couriers, payment options, provinces | `src/data/checkout.js` |
| FAQ answers | `src/data/faqs.js` |
| Facebook / Instagram / TikTok / contact details | `src/data/site.js` |
| Assistant replies | `src/store/assistant.js` |
| Sample orders and chats | `src/store/orders.js`, `src/store/chat.js` |
| Colors, fonts, layout | `src/styles/global.css`, `src/styles/v5.css`, `src/styles/admin.css` |

Instagram and TikTok links are empty in `site.js` and stay hidden until real URLs are added
(there is no Instagram account at @belladesignsph).

All prices, packages, orders and policies are sample values for demonstration.
