# Mereb Pay · Launch Deck

## If anything goes wrong: use the keyboard

The laptop keyboard runs the whole show by itself, with no phone, Wi-Fi or server needed once the page is open.

| Key | Does |
|---|---|
| **→**, **↓** or **Page Down** (clicker) | Next slide. On the live demo's scan code: skips the scan and shows the checkout on the on-screen iPhone. On the finale's *Awaiting first transaction* screen: straight to *Mereb Pay is now live*. |
| **←**, **↑** or **Page Up** (clicker) | Previous slide |
| **Space** | Next slide. **On the live demo (slide 24) it makes the payment**; pressed again after paying, it opens the finale. On the finale's *Awaiting first transaction* screen: straight to *Mereb Pay is now live*. |
| **End** | Jump to the live demo (slide 24) |
| **Home** | Back to the first slide |
| **R** | Reset: back to the **first slide**, the finale to standby, **and unpair the phone** (the scan code comes back) |
| **H** | Hide or show the phone address under the scan code on the live demo |
| **F** | Fullscreen on or off |

**The demo from the keyboard alone:** press **End**, then **Space** (pays: confetti, and a phone on screen shows *Payment successful*), then **Space** again for the finale, *Mereb Pay is now live*.

### The running order (25 slides)

1–5: Title → What is Mereb Pay → Getting started → How a customer pays → Ways to pay
6–9: Connected → Your money → Track & help → Closing
10: **How merchants use Mereb Pay**: a MacBook on the login screen with an iPhone beside it
11–22: **One slide per dashboard feature.** Moving from 10 to 11, a cursor clicks **Login**, the dashboard loads and the camera zooms right in on the sidebar. Each → moves the highlight to the next sidebar item (Dashboard, Notifications, Wallet, Daily Limit, Customers, Transactions, Reports & Analytics, Support Ticket, Payment Methods, Refund Management, Chargebacks, Settlement) with its description on the right
23: **First transaction**: the camera pulls back out to the MacBook (now on the dashboard) and the iPhone, whose button now reads **Scan QR**. "Mereb Pay has never processed a payment. That changes in a moment."
24: **Live demo**: moving from 23 to 24, the cursor glides from the MacBook to **Scan QR** on the iPhone and clicks it. The MacBook fades away and the iPhone zooms to the centre of the screen, with nothing else around it (no logo, no progress bar): its screen is the camera, with the pairing QR code in the viewfinder. (Jumping here with **End** skips the click and goes straight to the centred phone.) Scan that code with the presenter's phone: the same iPhone moves to the left and mirrors it live, and the right side explains each step. **The payment happens here**: confetti on approval, then *Payment successful* and the receipt, all on this slide
25: **Finale**: *Mereb Pay is now live*, with the first transaction card rising from the bottom (opened by **Done** on the phone's receipt, or **Space**)

---

## Starting it

1. **Mac:** double-click **`start.command`**. **Windows:** double-click **`start.bat`**.
2. Wait for the box that says **MEREB PAY · LAUNCH DECK IS RUNNING**. The first start takes about 30 seconds.
3. Open **Chrome** on the laptop and go to **http://localhost:7788**.
4. Press **F** for fullscreen.

If the computer asks whether to *allow incoming connections* (Mac) or *allow access* (Windows firewall), click **Allow**. Without that, the phone can't reach the laptop.

If 7788 is already taken, the box tells you which port it used instead (for example 7789). Use that number everywhere below.

## The phone

1. Put the phone on the **same Wi-Fi or hotspot** as the laptop. **Best: the laptop's own private hotspot**, so audience phones can't reach the show even if they scan the code on screen.
2. In the phone's browser, type the address from the box, for example **`http://192.168.1.58:7788/remote`**. It is also shown on the finale screen.
3. The dot in the bottom strip should say **LIVE**.
4. Set the phone's **Auto-Lock to Never** for the show (Settings → Display).

The phone shows the **Mereb Pay checkout** (ETB 100.00 to Mereb Pay):
- Pick **Telebirr** (or a bank under *Banks*), enter a number, then tap **Pay**. Pay works **from any slide**: it jumps the screen to the live demo and pays there. Pay can't fire twice.
- After paying, the phone shows *Payment successful*. Tap **View & download receipt**, then **Done** at the bottom of the receipt: the screen moves to the finale.
- The dark strip at the bottom is for the presenter: the current slide number and title, with the phone's status (Paired / Live / Offline) beside them. **← / →** change slides. Blue **Skip** jumps to the start of the next section (slides 1–9 → the merchant section → past the 12 feature slides to the zoom-out → the demo → the finale). On the live demo (before paying) and on the finale's *Awaiting first transaction* screen, Skip goes straight to *Mereb Pay is now live*, without a demo payment. Red **Reset**: hold it about a second (it fills as you hold) to return everything to standby, the screen to the first slide and the phone to the checkout.
- The phone number box is for show only. Nothing typed there is sent anywhere.

### Scanning in on slide 24

Slide 24 shows a QR code inside the on-screen iPhone's camera. Scan it with the presenter's phone camera. It opens the same checkout and **pairs** that phone: the code gives way to a large iPhone that mirrors it live (method, phone-number dots, scrolling; it scrolls down by itself to show the number and Pay), and the right side explains what's happening while the steps tick off. The number appears only as **+251 ●●● ●●● ●●●**; the digits never leave the phone. From then on **only that phone** can drive the show; any other phone that scans gets "Another phone is already paired". The laptop keyboard always works, and **R** frees the pairing. If the phone was already open on the checkout, scanning still works: it pairs the same phone.

**Going back after paying starts the payment over.** Once the payment has gone through, going back (← on the laptop or the phone) from the finale or the demo to the demo or any earlier slide puts the show back to standby, and the phone returns to a fresh checkout page (no method picked, no number). Going forward again, you can run the payment once more. Moving forward never resets anything.

## Right before you go on

- Open **http://localhost:7788**, press **R** (reset: first slide, and it unpairs any rehearsal phone).
- Check that the phone says LIVE and the slide number on it matches the screen.
- Check that the laptop is plugged in. The Mac start script keeps the screen awake by itself.

## When it breaks

| Problem | Do this |
|---|---|
| Phone says **Offline** | Use the laptop keyboard. Nothing else is needed. |
| Phone says *Another phone is already paired* | Someone else scanned first. Press **R** on the laptop, then **End** to get back to the scan code, and scan again with the presenter's phone. |
| The scan-code slide says *No network found* | The laptop isn't on Wi-Fi or a hotspot. Connect it and restart the show. |
| Phone can't open the address | Check it's on the same Wi-Fi as the laptop. Try the other address if the box lists more than one. Check the firewall prompt was answered with Allow. |
| Bottom-right corner of the screen says *Phone offline · keyboard works* | The server stopped or the network dropped. Keep going with the keyboard. When the server comes back, the screen reconnects by itself and the phone follows the laptop. |
| The black window was closed by mistake | The open slide keeps working from the keyboard. To bring the phone back, double-click the start script again. **Don't reload the page while the server is stopped.** |
| Demo or finale already shows a payment from a rehearsal | Press **R**. |
| Something in yellow on a slide | That's an unfilled placeholder. See below. |

## Other addresses

- **http://localhost:7788/ceremony** shows only the finale, for when leadership presents their own slides. It responds to the same keys and the same phone.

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

The slide order is one list in `components/slides/index.ts`. Moving or deleting a line there changes the whole show. Keep the `ceremony` line, because the phone's Pay button needs it.

---

## For developers

- Next.js App Router + Framer Motion + Tailwind v4. One Node process serves the screen and the phone. No database, no network at runtime, telemetry off.
- `npm install` once (needs internet). After that, `npm start` (= `node scripts/start.mjs`) builds if needed, binds `0.0.0.0`, rolls forward from port 7788, and prints the LAN URLs. Plain `next build && next start -H 0.0.0.0` also works and prints the phone URL (default port 3000).
- Realtime: `GET /api/events` (SSE, comment ping every 15s), `POST /api/control` `{ action: next|prev|goto|arm|pay|reset }` (`goto` takes `index`, `pay` takes an optional `method`), `GET /api/config`. State is a `globalThis` singleton in `lib/server/hub.ts`.
- Pairing: phones send `pair` / `mirror` (view, tab, method, digit count, scroll) with a localStorage `phoneId`; once paired, control from any other phone is refused (`{ ok: false, refused: true }`). The screen sends `unpair` on **R**. Logic in `refuse()` in `lib/server/hub.ts`.
- The big screen owns its own state. Keyboard presses apply locally first, then sync to the server. After a server restart the screen pushes its state back. A PAY pressed while the screen was cut off is never dropped.
- Brand tokens are in `lib/brand.ts`. No hex codes in components.
- **`npm run verify`** runs the Playwright end-to-end check (all slides, keyboard, phone PAY from slide 1, console errors, offline, killing the server mid-deck) and writes screenshots plus a contact sheet to `verify-output/`.

*The finale is a ceremonial simulation. It makes no payment and calls no payment system.*
