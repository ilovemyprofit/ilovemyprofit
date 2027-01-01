# Project memory

## Product intent & audience

- "iLoveMyProfit" — web app with three calculator tabs: Profit Check, Break-Even Goal, and Payment Reminder (tab names canonical), plus a free Invoice Generator at `/free-invoice-generator`.
- Each tool generates a branded PDF report (title: "iLoveMyProfit Report") plus a WhatsApp share flow.
- Audience: small-business/freelancer users, mobile-first, WhatsApp-heavy markets.
- Footer includes content/legal pages: Guides, About Us, Contact Us, Privacy Policy, Terms of Service, Affiliate Disclosure (existence not fully verified).
- Brand email: ilovemyprofit.official@gmail.com.
- SEO growth direction: dedicated crawlable URLs per tool and per platform (fee-calculator landing pages), monetized via recurring software affiliate partners.

## Brand personality & voice

- Professional, polished identity; branding is for sender's own outputs (PDF), not client-facing message text.
- Payment Reminder messages: professionally written, read as if from the user directly — clean, no site mentions/URLs.
- Invoice PDFs read as the user's own professional document to their client (no iLoveMyProfit branding except the bottom "Generated via" footer).
- Assistant tone: plain, helpful, action-oriented; toasts phrased as direct instructions.

## Visual design & UX direction

- Stack: Vite + React, Tailwind CSS with custom theme/utility classes.
- Invoice PDF follows international invoice conventions: single header (logo ≤9mm + business name 13pt bold #0F172A, email/address 9.5pt #334155 left; INVOICE 18pt bold + Invoice No/Issue Date/Due Date right-aligned top-right), grey divider (#CBD5E1) with 20mm emerald (#059669) left accent, BILL TO in left column below divider.
- Currency figures: strict 2-decimal formatting, ASCII hyphen for negatives (never Unicode −), explicit +/− for adjustments, right-aligned to margin.
- In-project toast system (no library); green "downloading now" toast on PDF download.
- Payment Reminder: template switcher bar — numbered pills (Template 1–3) plus cycle button; 9 templates (3 tones: Polite/Firm/Urgent), switching tone resets to Template 1.
- Footer renders exactly ONCE app-wide. Top: 3-column desktop grid — logo/tagline, "Tools & Guides", "Company & Legal" — plus "Popular Platform Calculators" link grid. Bottom bar: copyright left, centered "Built with ♥", clickable email right.
- Affiliate "Recommended Business Software" section: 4-card SaaS comparison grid, uniform card height, CTAs bottom-aligned, favicon containers with initials fallback. Zoho Books removed (2025 update).
- UX pattern: silent success paths — no toast on canceled share sheets; visible backup download link on desktop flows.

## Decisions, constraints & rationale

- Preserve exactly: existing design/theme colors, Adsterra ad slots, multi-currency selector, PDF export, WhatsApp share, core calculator logic, and invoice PDF bottom footer ("Generated via iLoveMyProfit.com" + page number).
- Invoice PDF builder (`src/lib/pdfFreeInvoice.ts`) is fully self-contained — does NOT use the shared report wrapper (which stamped a duplicate "PROFIT SUMMARY" header); it draws its own header, divider, and footer.
- Invoice Generator behavior: due date auto-computes from issue date + payment terms (Due on Receipt = same day, Net 7/15/30 = +N days); manual custom due date still allowed. Invoice currency selector is synced bidirectionally with the global top-navbar currency; non-preset navbar currencies still appear in the invoice list.
- Client-facing Payment Reminder messages contain zero iLoveMyProfit branding — branding stays only in the PDF.
- Affiliates in central `affiliates.ts`: Systeme.io and Hostinger live with active emerald sponsored CTAs; Brevo and GetResponse pending — muted disabled "Coming Soon" buttons (empty-URL cards hidden on calculator tabs, shown in software directory). Pasting a URL activates the card.
- All 11 SEO routes are client-side (SPA) with `public/_redirects` (`/* /index.html 200`):
  - Tool routes: `/profit-calculator`, `/break-even-calculator`, `/payment-reminder-generator`, `/free-invoice-generator`; `/` defaults to Profit Check.
  - Platform routes (pre-select platform + default fee in Profit Check, dynamic `<title>`/meta description, ~250-word fee guide + 3 FAQs): `/shopify-profit-calculator` (2.9%), `/amazon-fba-profit-calculator` (15%), `/ebay-profit-calculator` (13.25%), `/etsy-profit-calculator` (6.5%), `/tiktok-shop-profit-calculator` (6%), `/upwork-fee-calculator` (10%), `/fiverr-fee-calculator` (20%), `/daraz-profit-calculator` (12%).
- URL sync is enforced: tool tab clicks and major-platform dropdown selection navigate to their routes; active tab derived from URL. Logo is a plain home link.
- Internal linking: Footer "Popular Platform Calculators" grid and /guides link all tool/platform URLs; `public/sitemap.xml` lists them (`https://ilovemyprofit.com/...`).
- PDF date: user's exact local system date via `toLocaleDateString('en-US', …)` — never UTC-derived or hardcoded.
- WhatsApp share (`src/lib/pdfShare.ts`): mobile-with-file-support shares PDF + itemized text breakdown; desktop fallback downloads PDF and opens WhatsApp `send?text=` via temporary anchor. Breakdowns always itemized with real numbers — never placeholders.
- PDF download uses Blob + temporary hidden anchor with backup link fallback; helpers centralized in `src/lib/pdfShare.ts`, `src/lib/pdfBrand.ts`.
- Profit Check accepts `presetPlatform`/`presetFee` props so platform pages pre-select calculator state.

## Open questions & assumptions

- Exact PDF branding assets (logo, colors, fonts) beyond the invoice spec not yet captured.
- Brevo, GetResponse affiliate URLs pending — paste into `affiliates.ts` when ready.
- Footer legal/content pages — actual routes not fully verified.
- Invoice PDF layout changes (self-contained header, alignment fixes) verified via build only; visual/browser check of generated PDFs not done.
- Runtime click-through of earlier URL-sync, footer dedup, and 4-column affiliate grid not browser-tested yet.
- `navigator.share`-with-files edge cases beyond the desktop fallback not documented; feature-detection assumed sufficient.
- Pre-existing lint errors in RecentCalculations and pdfBrand (untouched files).