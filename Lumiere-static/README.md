# Lumière — Wedding Website Template (Static version)

Ivory silk and antique gold. Classic, romantic and timeless.

Works on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, any web space). No build step and no database.

## What's inside

| Feature | Where |
|---|---|
| Invitation intro: a sealed ivory envelope with a wax-seal monogram over a soft looping silk video. The flap lifts, the card slides out and comes forward | top of `index.html` |
| Personal greeting ("Dear Olivia") from the link | `?guest=Name` |
| Live countdown + walking bride & groom that meet on the day | `#countdown` |
| Story, venues, schedule, dress code palette, gifts, entourage, FAQ | sections in `index.html` |
| Your monogram, drawn automatically from your initials (seal, header, closing, browser tab) | `couple.initials` in `config.js` |
| Registry links (Zola, Amazon, honeymoon fund…) | `registry` in `config.js` |
| Travel & stay: hotel room blocks plus airport, parking and shuttle tips | `stay` in `config.js` |
| Photo gallery with lightbox | `#gallery` |
| RSVP form (Google Sheets, Formspree, email or demo) | `#rsvp` |
| QR-code seating lookup | `#seating` |
| Printable QR kit: entrance sign, table cards, guest place cards, personal invite links | `qr-kit.html` |
| Add to calendar (.ics and Google Calendar) | buttons |
| Fill-in-the-form editor with live preview, no code needed | `edit-my-website.html` |

## 1. Edit your details (5 minutes, no code)

Double-click **`edit-my-website.html`**. It opens a simple form with your website live beside it. Type your names, pick your date, add photos, registry, hotels and seating, and watch the preview change as you go.

1. Click **Connect my folder** and choose this folder (the one with `index.html`). Your browser asks once for permission.
2. Make your changes. New photos are resized and copied into `assets/` for you.
3. Click **Save changes**. Your old settings are kept in `config-backup.js`.

Use Chrome or Edge on a computer for one-click saving. In Safari or Firefox, **Save** downloads a new `config.js` (and any new photos) for you to drop into this folder.

Prefer editing by hand? Everything lives in **`config.js`**. Open it in any text editor, save and refresh the page.

- `date` uses your time zone offset, for example `'2027-06-12T15:00:00-04:00'`. The editor works this out for you.
- `walkingCouple.days` is how many days before the wedding the couple start walking toward each other.
- Text inside quotes can contain anything except an unescaped `'`. Write `’` or `\'` for apostrophes.

## 2. Your monogram, photos and video

**Monogram:** nothing to design. Type your initials in `couple.initials` (for example `'E & L'`) and the monogram on the seal, header, closing and browser tab is drawn for you in this design's fonts and color. To change its color, edit `monogramStyle.color`. To use your own artwork instead, put a transparent PNG in `assets/` and set `monogram: 'assets/your-file.png'`.

**Photos:** put your files in `assets/` and update the paths in `config.js` (`heroPhoto`, `featurePhoto`, `rsvpPhoto`, `gallery`). Portrait photos around 1200×1800 px work best.

**Video:** the site uses a soft silk loop (`assets/silk.mp4`) with your monogram and names written over it, so it already matches your names. To use your own short muted MP4, set `introVideo`, and set `film.showNames: false` if your video already shows your names.

## 2b. Registry and travel

- `registry.items`: one line per registry, with a name, a short note and the link. Leave the list empty (`items: []`) to hide the Registry section and its menu link.
- `stay.hotels`: hotels or room blocks, with a note for the group code and booking deadline. `stay.tips`: short questions and answers about the airport, parking or shuttles. Leave both empty to hide Travel & stay.

## 3. Colors and fonts

Colors are at the top of `css/style.css` (`:root { … }`). You can also override them from `config.js`, for example:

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
2. Publish the site and set `siteUrl` to its address, for example `'https://jamesandsophia.com/'`.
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

