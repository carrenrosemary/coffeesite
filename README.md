# BrewHaven

Landing page for a small-batch coffee shop in Miami.

## What's in it
- Fixed header with a promo bar (`BREW10`, 10% off first orders through Jan 31, 2027) and a cart button
- Hero section with links to the blends and contact info
- Three coffee cards (Ethiopian Yirgacheffe, Columbian Supremo, Dark Roast Espresso) with `Add to cart` buttons
- A `<dialog>` cart that tracks items, subtotals, and sends an order request by email to `bhavencoffee@gmail.com` (payment is handled outside the site)
- CSS snowfall that turns off under `prefers-reduced-motion: reduce`
- Footer with address, hours, phone/email links, and social placeholders

## Files
- `index.html` — page markup and cart dialog
- `styles.css` — layout, coffee palette variables, responsive rules, snow animation
- `script.js` — cart state and dialog behavior
- `1.jpg`–`4.jpg` — hero and product photos

## Run locally
Open `index.html` in a browser or use a local server (like Live Server) so relative image and script paths resolve cleanly[cite: 1, 2, 3].
