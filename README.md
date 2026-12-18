# The Next Level Handyman LLC — Website & Admin CMS

Production Next.js 15 (App Router) website for **The Next Level Handyman LLC** (Bradley, IL), developed by **StellR IT LLC**.

## Key Features
- **Handyman Flat-Rate Homepage**: Upfront pricing for 15 core handyman services, Housecall Pro online booking, Gift Up Gift Cards integration, deduplicated reviews carousel, 30-mile Kankakee / Iroquois / Will County service area, FAQs, and Colossians 3:23 footer.
- **Standalone Instant Price Calculator (`/quote`)**: Theme-independent HTML calculator (`public/quote-calculator.html`) served via `/api/quote-html/` and 1-click replaceable from `/admin` without altering pricing formulas.
- **Careers & Application System (`/careers`)**: Handyman job page ($25/hr + 10% commission + $20 per 5-star review), 1–5 skill self-rating matrix, persistent Cloudinary resume & work photo uploads, MongoDB storage, and email delivery to `thenextlevelhandymanllc@gmail.com`.
- **Custom Admin Dashboard (`/admin` & `/admin/login`)**: Secure `scrypt` + HMAC-signed HTTP-only cookie authentication backed by MongoDB Atlas. Manage Homepage/SEO, Services & Starting Prices, FAQs, Cloudinary Media (images & videos), Standalone Quote Calculator HTML, Career Applications (with side-by-side 1–5 skill comparisons), and Contact Leads.
- **Technical SEO & Security**: LocalBusiness JSON-LD schema, `/sitemap.xml`, `/robots.txt`, canonical URLs, and Vercel Edge Middleware (US & Nepal geo-restriction + unwanted bot/scraper blocking).

## Environment Variables (Configure in Vercel & `.env.local`)
| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | Database name (default: `nextlevelhandy`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for images, videos & resumes |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_HOST` | Zoho SMTP host (`smtppro.zoho.com`) |
| `SMTP_PORT` | SMTP port (`465`) |
| `SMTP_SECURE` | `true` for SSL/TLS |
| `SMTP_USER` | Zoho sender account |
| `SMTP_PASS` | Zoho app password |
| `CONTACT_FROM_EMAIL` | Verified Zoho From address |
| `CONTACT_TO_EMAIL` | Lead recipient email |
| `CAREERS_TO_EMAIL` | Careers application recipient (`thenextlevelhandymanllc@gmail.com`) |
| `ADMIN_SESSION_SECRET` | Optional custom HMAC secret for admin cookies |

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```

## Admin Access
- URL: `/admin` (redirects to `/admin/login`)
- Default credentials seeded on first boot: username `admin`, password `admin` (change anytime under **Leads & Account** inside `/admin`).
