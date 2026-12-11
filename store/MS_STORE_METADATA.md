# PropKit — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **PropKit**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | PropKit — AI proposal & quote generator |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | Everyone (E) — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($24 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/propkit-lx/ |
| Web manifest URL | https://lm203688.github.io/propkit-lx/manifest.webmanifest |
| Package name | com.lxstudio.propkit |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/propkit-lx/ |

## Short description (29 chars, limit 100)

> AI proposal & quote generator

## Long description

Write professional client proposals and quotes locally. Manual CRUD plus AI drafting with your own key. CSV/JSON export and stats. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry. AI features use your own key (Google Gemini); requests go directly from your app to that provider — we are not in the middle.

**Free** — no account, no sign-up:
- Manual proposals (up to 10/month) + AI generation (up to 20/month)
- up to 20 AI generations per month

**Pro (one-time, via Paddle)**: Everything in Free, no monthly limits ($24 once).

**FAQ**

- **Where is my data stored?** On your device in IndexedDB. Nothing is uploaded.
- **Does it use AI?** Yes — AI drafting with your own Gemini key. Requests go directly from your browser to Google; we are not in the middle.
- **Is there a free version?** Yes — manual proposals (up to 10/month) and AI generation (up to 20/month) are free. Pro removes the limits.
- **What does Pro cost?** $24 one-time, no subscription.

## Keywords (8)

proposal, quote, freelance, local, offline, privacy, ai proposal, client proposal

## Screenshots (1920×1080, English captions — CAPTURE ON A REAL DEVICE BEFORE SUBMITTING)

| File | Caption |
|---|---|
| `screenshots/01-shot1.png` | Proposal CRUD: title, client, amount, status, scope |
| `screenshots/02-shot2.png` | AI drafting with your own Gemini key — review before saving |
| `screenshots/03-shot3.png` | Stats: totals and by-status breakdown |
| `screenshots/04-shot4.png` | CSV / JSON export in clean columns |
| `screenshots/05-shot5.png` | IndexedDB local storage — zero upload |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo `icons/`, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/propkit-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/propkit-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/propkit-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
