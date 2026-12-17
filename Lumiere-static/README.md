# Lumière — Wedding Website Template (Static version)

Ivory silk and antique gold. Classic, romantic and timeless.

Works on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, any web space). No build step and no database.

## What's inside

| Feature | Where |
|---|---|
| Invitation intro: a sealed ivory envelope with a wax-seal monogram over the looping silk monogram video. The flap lifts, the card slides out and comes forward | top of `index.html` |
| Personal greeting ("Dear Maria") from the link | `?guest=Name` |
| Live countdown + walking bride & groom that meet on the day | `#countdown` |
| Story, venues, schedule, dress code palette, gifts, entourage, FAQ | sections in `index.html` |
| Photo gallery with lightbox | `#gallery` |
| RSVP form (Google Sheets, Formspree, email or demo) | `#rsvp` |
| QR-code seating lookup | `#seating` |
| Printable QR kit: entrance sign, table cards, guest place cards, personal invite links | `qr-kit.html` |
| Add to calendar (.ics and Google Calendar) | buttons |

## 1. Edit your details (5 minutes)

Open **`config.js`** in any text editor. Every name, date, venue, schedule item, photo, FAQ, RSVP option and seat lives there. Save and refresh the page.

- `date` uses your time zone offset, for example `'2027-06-12T15:00:00+08:00'`.
- `walkingCouple.days` is how many days before the wedding the couple start walking toward each other.
- Text inside quotes can contain anything except an unescaped `'`. Write `’` or `\'` for apostrophes.

## 2. Replace the photos, logo and video

Put your files in `assets/` and update the paths in `config.js` (`heroPhoto`, `featurePhoto`, `rsvpPhoto`, `gallery`, `monogram`, `introVideo`). Portrait photos around 1200×1800 px work best. The monogram should be a transparent PNG. The intro video (Lumière) should be a short muted MP4 loop.

## 3. Colours and fonts

Colours are at the top of `css/style.css` (`:root { … }`). You can also override them from `config.js`, for example:

```js
theme: { gold: '#9c7a45', ivory: '#f7f2ea' },
```

## 4. RSVP

In `config.js` → `rsvp.provider`:

- `'demo'` (default): nothing is sent. Good for previews.
- `'google-sheets'`: follow the steps at the top of `google-apps-script.gs`, then paste the web app URL into `rsvp.endpoint`. Each reply becomes a row in your sheet.
- `'formspree'`: create a free form at formspree.io and paste its URL into `rsvp.endpoint`.
- `'email'`: opens the guest's email app addressed to `rsvp.email`.

Want replies stored on your own server with an admin dashboard? Use the **PHP version** of this template.

## 5. QR seating

1. Fill in `seating.tables` in `config.js` (one entry per table, guests spelled the way they will type them).
2. Publish the site and set `siteUrl` to its address, for example `'https://jeremyandshannen.com/'`.
3. Open `qr-kit.html`, tick what you need and click **Print / Save as PDF**:
   - **Entrance sign**: one big QR code. Guests scan it and type their name.
   - **Guest place cards**: each card's QR opens the site straight to that guest's table.
   - **Table cards**: table number with the guest list.
   - **Personal invite links**: send each guest their own link and the invitation greets them by name.

Search ignores capital letters and accents, and matches first names or partial names.

## 6. Publish

Upload the whole folder. For GitHub Pages: create a repository, upload the files to the root, then Settings → Pages → Deploy from branch → `main` / root.

Tip: `index.html?skipintro` opens the site without the invitation animation.

## Credits

Fonts from Google Fonts (SIL Open Font License). QR code generator by Kazuhiko Arase (MIT). "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.

