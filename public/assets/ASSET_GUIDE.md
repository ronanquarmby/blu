# Blu asset drop guide

Place real brand and product files here, then update `src/lib/assets/manifest.ts` `src` fields.

## Folders

- `brand/` — logo light/dark (SVG or PNG)
- `products/water-systems/` — under-sink units, rear views
- `products/dehumidifiers/` — 20L / 50L product shots
- `products/accessories/` — Smart Faucet + control panel
- `lifestyle/` — kitchen / living-space photography or video stills

## Manifest keys to update

See `src/lib/assets/manifest.ts` ids such as:

- `brand-logo-light`, `brand-logo-dark`
- `hero-coastal-home`
- `water-3in1-primary`, `water-2in1-primary`, `water-system-rear`
- `faucet-primary`, `faucet-controls`
- `dehumidifier-20l`, `dehumidifier-50l`
- `water-lifestyle-kitchen`, `dehumidifier-lifestyle`

Until `src` is set, the site renders labelled CSS placeholders — never broken image links.

## Brand logos

| File | Use |
| --- | --- |
| `brand/logo-light.png` | White + pale-blue wordmark for dark backgrounds (header/footer/hero) |
| `brand/logo-dark.png` | Black + pale-blue wordmark for light backgrounds |

## Current product assets (as of latest drop)

| File | Used for |
| --- | --- |
| `products/water-systems/water-3in1-front.png` | 3-in-1 4L front |
| `products/water-systems/water-3in1-rear.png` | 3-in-1 4L rear |
| `products/water-systems/water-2in1-*.png` | **Not yet supplied** — placeholders until 2L images arrive |
| `products/accessories/faucet-primary.png` | Smart Faucet profile |
| `products/accessories/faucet-controls.png` | Faucet control panel |
| `products/dehumidifiers/dehumidifier-20l.png` | 20L dehumidifier |
| `products/dehumidifiers/dehumidifier-50l.png` | 50L dehumidifier |

Still pending: dedicated 2-in-1 2L photography, brand logos, lifestyle/hero photography.
