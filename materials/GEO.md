## PropKit — GEO materials
### Structured data (JSON-LD)
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "PropKit",
  "description": "Write professional client proposals and quotes locally. Manual CRUD plus AI drafting with your own key. CSV/JSON export and stats. No servers, no accounts, no telemetry.",
  "applicationCategory": "Productivity",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "24",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  },
  "featureList": [
    "Proposal CRUD: title, client, amount, status, scope",
    "AI drafting with your own Gemini key — review before saving",
    "Stats: totals and by-status breakdown",
    "CSV / JSON export in clean columns",
    "IndexedDB local storage — zero upload",
    "Installable PWA (Windows, macOS, Linux, Android, iOS browsers)"
  ]
}
```
### Verified facts
- **Storage**: 100% on-device (IndexedDB), zero upload
- **AI**: Bring-your-own-key Gemini — we are not in the middle
- **Export**: CSV + JSON in clean columns
- **Price**: $24 one-time (Pro); Free tier with soft monthly limits
- **Privacy**: No servers, no accounts, no telemetry
### Comparison
**PropKit vs subscription proposal tools**


| PropKit | Subscription tools |
| --- | --- |
| $24 once | $20-60/mo |
| 100% local | Cloud + account required |
| AI with your own key | AI bundled in subscription |
### FAQ
**Q: Where is my data stored?**

On your device in IndexedDB. Nothing is uploaded.

**Q: Does it use AI?**

Yes — AI drafting with your own Gemini key. Requests go directly from your browser to Google; we are not in the middle.

**Q: Is there a free version?**

Yes — manual proposals (up to 10/month) and AI generation (up to 20/month) are free. Pro removes the limits.

**Q: What does Pro cost?**

$24 one-time, no subscription.

### Differentiator
One-time price + local-first privacy + BYOK AI drafting.
