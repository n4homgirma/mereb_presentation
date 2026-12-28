# Mereb Pay · Launch Deck

## Running the show: the keyboard

The laptop keyboard (or a clicker) runs the whole show. No Wi-Fi is needed, and once the page is open it keeps working even if the server stops.

| Key | Does |
|---|---|
| **→**, **↓** or **Page Down** (clicker) | Next slide |
| **←**, **↑** or **Page Up** (clicker) | Previous slide |
| **Space** | Same as → |
| **End** | Jump to the payment screens (slide 37) |
| **Home** | Back to the first slide |
| **R** | Reset: back to the **first slide**, the payment to standby |
| **F** | Fullscreen on or off |

**The payment screens (slide 37):** there is no live demo. Each **→** or **Space** shows the next screen on the iPhone: checkout → telebirr chosen → phone number typed in → ready to pay → PIN → *Payment successful*. One more opens the finale. **←** steps back through them.

### The running order (40 slides)

1: **Title**: *Mereb Pay: From Licence to Launch*, the six-month status report, with *Soft launch* above it
2: **What I will cover today**: the agenda for the whole deck

**About Mereb Pay**
3–6: What is Mereb Pay → Getting started → How a customer pays → Ways to pay
7–10: Connected → Your money → Track & help → Closing

**The six-month status report** (words in `content/report.ts`, each slide with the report's footer line)
11: Where we stand today (six tiles)
12: What a payment gateway is (five steps and the licence)
13: Who Mereb Pay is (company facts, products ready at launch, payment methods)
14: Our vision, mission and values (words in `content/strategy.ts`, from the Corporate Strategy FY2027–FY2029): each value carries its initial letter
15: **We are MEREB**: full screen. As it opens, the network's wave sweeps left to right and the giant letters M E R E B ignite one by one as it passes; a thread links them, each letter unfolds its value (Merchant first, Ease, Reliability, Ethics, Better together), and a light sweeps across the word. It replays each time you arrive on the slide
16–17: Our journey, step by step: Part 1 (licensing and company setup) and Part 2 (partners and launch readiness)
18: Documents, policies and manuals
19: Technology and partners (status table: green complete, amber in progress)
20: People, office and governance
21: Challenges and how we solved them
22: Soft launch and next steps (the eight-week pilot)

**Merchants and a payment**
23: **How merchants use Mereb Pay**: a MacBook on the login screen with an iPhone beside it
24–35: **One slide per dashboard feature.** Moving from 23 to 24, a cursor clicks **Login**, the dashboard loads and the camera zooms right in on the sidebar. Each → moves the highlight to the next sidebar item (Dashboard, Notifications, Wallet, Daily Limit, Customers, Transactions, Reports & Analytics, Support Ticket, Payment Methods, Refund Management, Chargebacks, Settlement) with its description on the right
36: **How a payment works**: the camera pulls back out to the MacBook (now on the dashboard) and the iPhone, whose button now reads **Open checkout**. "Paying with Mereb Pay takes a few simple steps."
37: **Paying with telebirr**: moving from 36 to 37, the cursor glides from the MacBook to **Open checkout** on the iPhone and clicks it. The MacBook fades away and the iPhone moves to the left, **straight on the Mereb Pay checkout**. (Jumping here with **End** skips the click.) The right side explains each screen as you step through them; the number and the PIN type themselves, and confetti falls on *Payment successful*
38: **Finale**: *Mereb Pay is now live*, with the transaction record rising from the bottom (opened by **Space** or **→**)

**After the finale**
39: What we ask of our stakeholders (the five asks)
40: Thank you (with the CEO's contact line)

---

## Starting it

1. **Mac:** double-click **`start.command`**. **Windows:** double-click **`start.bat`**.
2. Wait for the box that says **MEREB PAY · LAUNCH DECK IS RUNNING**. The first start takes about 30 seconds.
3. Open **Chrome** on the laptop and go to **http://localhost:7788**.
4. Press **F** for fullscreen.

If 7788 is already taken, the box tells you which port it used instead (for example 7789). Use that number instead.

## Good to know

**The finale always opens on *Mereb Pay is now live*,** with the transaction record, however you get there (→ or Space). There is no *Awaiting transaction* screen in the deck. (The standalone `/ceremony` page still waits for a payment.)

**Going back:** ← from the finale returns to *Payment successful*, and further ← steps back through the payment screens. Leaving slide 37 for an earlier slide starts the payment over.

**Reloading the page** keeps you on the same slide. A new tab starts from the first slide.

## Right before you go on

- Open **http://localhost:7788**, press **R** (reset: first slide, payment on standby).
- Check that the laptop is plugged in. The Mac start script keeps the screen awake by itself.

## When it breaks

| Problem | Do this |
|---|---|
| The black window was closed by mistake | The open slide keeps working from the keyboard. **Don't reload the page while the server is stopped.** |
| Slide 37 or the finale already shows a payment from a rehearsal | Press **R**. |
| Something in yellow on a slide | That's an unfilled placeholder. See below. |

## Other addresses

- **http://localhost:7788/ceremony** shows only the finale, for when leadership presents their own slides. **Space** makes the payment and **R** resets it.

---

## Editing words (no coding)

All wording is in the **`content/`** folder:

- `content/deck.ts`: the deck slides (the wording comes from *MerebPay: How It Works After Launch*)
- `content/ceremony.ts`: finale wording and the finale receipt
- `content/merchant.ts`: the merchant section: intro title and the twelve feature descriptions (four are drafts written from the screen names and marked DRAFT: Daily Limit, Customers, Refund Management, Chargebacks)
- `content/product.ts`: the checkout, success, receipt, QR and dashboard screens: amount, merchant, company details on the receipt, wallets and banks
- `content/placeholders.ts`: **values waiting to be filled**

Change only the text between the quote marks. Save the file, then stop the show (Ctrl + C) and start it again. It rebuilds by itself.

### Placeholders (shown in yellow)

Anything in `content/placeholders.ts` that contains the word **TODO** appears in **yellow** on the screen, and the start window lists it until someone replaces it.

**Two are pending:** the **customer name** and the **masked customer phone** (e.g. `+251 9•• ••• 123`) shown on the success screen and receipt. Fill them in, or the yellow boxes show on the projector.

### Logo

The official white logo is built into `components/ui/LogoArt.tsx`, so it needs no image files or network. The title slide uses the vertical lockup, content slides use the horizontal lockup in the corner, and the finale uses the mark alone. Moving between slides, the mark and wordmark morph from one lockup into the next.

### Reordering or removing slides

The slide order is one list in `components/slides/index.ts`. Moving or deleting a line there changes the whole show. Keep the `live-phone` and `ceremony` lines: the payment and the finale need them.

---

## For developers

- Next.js App Router + Framer Motion + Tailwind v4. No API routes, no database, no network at runtime, telemetry off.
- `npm install` once (needs internet). After that, `npm start` (= `node scripts/start.mjs`) builds if needed, rolls forward from port 7788, and prints the address. Plain `next build && next start` also works (default port 3000).
- All show state (slide, payment phase) lives in the browser, in `components/show/ShowProvider.tsx`. It is saved to `sessionStorage` so a reload stays on the same slide.
- Brand tokens are in `lib/brand.ts`. No hex codes in components.
- **`npm run verify`** runs the Playwright end-to-end check (all slides, keyboard, the payment screens, reload, console errors, offline, killing the server mid-deck) and writes screenshots plus a contact sheet to `verify-output/`.

*The finale is a ceremonial simulation. It makes no payment and calls no payment system.*
