# Pavitra Jeev Karunamaya Foundation

A full-stack, editorial-style dog rescue & animal welfare NGO platform built with **Next.js (App Router, pure `.js` — no TypeScript, no shadcn/ui)**, **Tailwind CSS**, **Framer Motion**, **MongoDB / Mongoose**, **bcrypt + HTTP-only JWT authentication**, and **Cloudinary / chunked local media storage**.

## Features

### Public Website
- **Home** (`/`) — Cinematic hero, About section, animated Impact Statistics (100% database-driven, never fabricated), Our Work pillars, Featured Rescue Stories, Rescue & Awareness Videos, Masonry Photo Gallery with category filters & lightbox, Support Our Mission pathways, Testimonials (strictly real entries), Social Media showcase (Instagram-style grid + YouTube showcase), and full editorial footer.
- **About Us** (`/about`)
- **Mission & Vision** (`/mission`)
- **Our Work** (`/work`) — Emergency Rescue, Medical Treatment & Surgeries, Street Dog Feeding, Vaccination & Healthcare, Rehabilitation & Shelter, Animal Awareness Campaigns.
- **Rescue Stories** (`/rescue-stories` & `/rescue-stories/[slug]`) — Interactive Before & After comparison slider, treatment notes, photo timeline, and embedded rescue/recovery videos.
- **Media Gallery** (`/gallery`) — Filterable masonry gallery with keyboard-accessible lightbox.
- **Videos** (`/videos`) — Supports both YouTube links and direct computer-uploaded MP4/WebM/MOV videos.
- **Become a Volunteer** (`/volunteer`) — Wired directly to MongoDB enquiries.
- **Donate / Support Us** (`/donate`) — UPI/Bank details managed from admin dashboard with one-click copy + donation/sponsorship enquiry form.
- **Contact Us** (`/contact`) — General contact form + dedicated **Emergency Animal Rescue Request** tab (`/contact?tab=rescue`).
- **Legal & SEO** — `/privacy-policy`, `/terms`, dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata.

### Admin Dashboard (`/admin/login` → `/admin/dashboard`)
- **Overview** — Live counts of rescue stories, images, videos, published sections, volunteer/contact/donation/rescue enquiries, recent activity log, and storage mode indicator.
- **Website Content** — Edit hero text/image/video, About copy, Mission & Vision, Impact stats, Contact info, Donation/UPI/Bank details & QR image, Footer/Legal copy, and Homepage section visibility toggles.
- **Our Work Pillars** — Edit descriptions, highlights, cover images, and attached videos for each program.
- **Image Upload Manager** — Multi-file drag & drop, live previews before publishing, progress bars, category & website placement controls, visibility toggles, edit modal, and delete confirmation.
- **Video Upload Manager** — Direct computer video uploads (chunked 2 MB slices or direct signed Cloudinary uploads with live progress bar) + YouTube link support, custom thumbnails, category & section placement, publish/unpublish, edit/delete.
- **Rescue Stories Manager** — Full CRUD with before/after photo upload, extra gallery photos, attached videos, featured toggle, and publish status.
- **Gallery Categories** — Create, organize, and delete filter categories.
- **Testimonials Manager** — Publish genuine verified quotes from supporters and volunteers.
- **Enquiry Management** — Filter by type/status, search, view full detail modal, update status, save follow-up notes, delete with confirmation.
- **Social Media Management** — Update Instagram, Facebook, YouTube, and WhatsApp URLs globally across the site.
- **Admin Accounts (RBAC)** — Super Admins can add/remove `editor`, `admin`, and `super_admin` accounts.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment:**
   Copy `.env.example` to `.env.local` and set `MONGODB_URI` and a strong `JWT_SECRET`.
   - Optionally add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to enable cloud CDN storage and direct-to-Cloudinary large video uploads.
   - Without Cloudinary keys, the app automatically falls back to local persistent `uploads/` storage with true 2 MB chunked video uploads and HTTP `Range` streaming (`/api/uploads/...`).
3. **Ensure MongoDB is running**, then optionally run:
   ```bash
   npm run seed
   ```
   *(The seed script creates base categories and site config without inserting any fake stats, fake testimonials, or fake rescue stories.)*
4. **Run the development server:**
   ```bash
   npm run dev
   ```
5. **First-time Admin Setup:**
   Visit `http://localhost:3000/admin/login`. When no admin accounts exist yet, the page safely presents a one-time Super Admin creation form (locks permanently after the first account is created).

## Tech Stack
- Next.js 15 (App Router, `.js` only)
- React 19
- Tailwind CSS 3.4
- Framer Motion
- Lucide React
- MongoDB Atlas / Mongoose 8
- bcryptjs + jose (HTTP-only JWT cookie sessions)
- Zod validation
- Cloudinary SDK + local chunked upload fallback
