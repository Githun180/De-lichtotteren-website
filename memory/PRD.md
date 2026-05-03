# Grand Café de Lichttoren — Website PRD

## Problem Statement
"Build me a website that generates more sales for this company. Make it clean and aesthetic." — for **Grand Café de Lichttoren**, an upscale grand café in Eindhoven (Netherlands), located in the historic former Philips Lichttoren (Light Tower) factory, est. 1909.

## User Choices (verbatim)
- **Primary goal**: Table reservations
- **Languages**: English + Dutch (toggle)
- **Visual style**: "Modern Industrial with a touch of Luxury. Dark mode aesthetic using charcoal and warm brass accents, high-quality full-width photography, and clean, architectural typography"
- **Features**: Online reservation system, automated email confirmations, CMS for menu updates, contact form for group events
- **Newsletter**: No

## Architecture
- **Backend**: FastAPI + Motor (MongoDB). JWT admin auth. 37 menu items auto-seeded. Email sending is MOCKED (console log only).
- **Frontend**: React 19 + Tailwind + shadcn/ui + lucide-react + framer-motion. Client-side i18n (NL/EN) via React Context, persisted to localStorage.
- **Fonts**: Playfair Display (serif display) + Manrope (sans body) — Jewel & Luxury archetype.
- **Palette**: `#0E0E0F` charcoal base, `#14141A` surface, `#B5894A` brass primary, `#C9A35E` brass-light.

## Implemented (2026-05-03)
- ✅ Hero with full-bleed Lichttoren tower photo + dual CTAs
- ✅ Story section (1909 Philips heritage, stats block: 1909 / 4.1★ / 696+)
- ✅ Menu section — 8 categories (Lunch Classics, Flatbreads, Burgers, Salads, Grill, Sides, Kids, 3-Course), CMS-driven, dotted-leader layout, NL/EN names & descriptions, V/VG tags
- ✅ Gallery (5-tile bento grid)
- ✅ Reservation form — name/email/phone/date/time/party/occasion/requests → POST /api/reservations
- ✅ Group Events inquiry form → POST /api/group-inquiries
- ✅ Footer with hours (7-day), address, embedded Google Map, phone, email
- ✅ Sticky translucent header with NL/EN toggle + mobile menu
- ✅ Admin CMS at `/admin` — JWT login, tabs for Reservations (status update), Menu (CRUD with NL/EN fields, tags, ordering), Group Inquiries
- ✅ 100% backend tests (12/12) + 100% frontend flows pass

## User Personas
1. **Local diner / tourist** — wants to reserve a table quickly on mobile
2. **Group organizer** — needs private dining / corporate event info
3. **Admin / manager** — updates menu, reviews reservations + inquiries

## Known MOCKED integrations
- **Email confirmations** (reservation + group inquiry) — logged to backend console only. To make real, swap `send_confirmation_email` in `/app/backend/server.py` for Resend/SendGrid call (user can add API key later).

## Admin Credentials
- Email: `admin@lichttoren.nl`
- Password: `lichttoren2026`
- JWT secret in `/app/backend/.env` — rotate before prod.

## Backlog (deferred)
- **P1** Real email sending (Resend integration) — requires API key from user
- **P1** Reviews / testimonials section (social proof → conversion)
- **P1** Seasonal specials banner (promote 3-course menu / holiday events)
- **P2** Loyalty / gift cards (pre-paid revenue, repeat visits)
- **P2** Mobile sticky "Reserve now" bar
- **P2** OpenTable / Formitable deep-link integration
- **P2** Analytics (GA4 / Plausible)
- **P2** SEO metadata per language + sitemap
- **P3** Instagram feed embed
- **P3** Online takeaway ordering

## Next Actions
User chose to publish as-is. Offer deployment guidance via support/deployment agent when requested.
