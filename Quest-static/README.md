# Quest: a wedding website you can walk around

Guests break a wax seal, read your invitation scroll, then walk the two of you
around a hand-drawn fantasy map. Every place on the map opens a part of your wedding.

| Place | What's inside |
|---|---|
| The Clock Tower | Countdown and add-to-calendar |
| The Wedding Chapel | Ceremony, order of the day, dress code |
| The Hall of Tales | Your story and photos |
| The Guild Hall | Wedding party |
| The Quest Board | RSVP form |
| The Feasting Tavern | Reception and gifts |
| The Seer's Tent | Find-your-seat lookup and QR code |
| The Treasure Vault | Registry |
| The Oracle Well | Questions and answers |
| The Harbor Inn | Travel and places to stay |

**How guests move:** W A S D or arrow keys on a computer (E to enter a place).
On a phone: tap anywhere to walk, tap a place to go inside, or use the arrow pad.
Guests who just want the facts can open the **Quest log** and jump straight to any place.

**To make it yours:** edit `config.js` only. Your names, date, venues, schedule, RSVP,
seating and the place names on the map (`quest.places`) all live there.
Set a place to `false` to remove it from the map.
The map comes as an inked, old-school adventure map. For bright storybook colors instead, set `quest.style` to `'classic'`.

**Handy links**
- `yoursite.com/?guest=Olivia` greets a guest by name
- `yoursite.com/#seating` opens the Seer's Tent straight away (use it for the table QR sign)
- `yoursite.com/#rsvp` opens the Quest Board straight away
