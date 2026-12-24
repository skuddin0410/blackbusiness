# Black Business Magazine: website + CMS

Same stack as CanadianSME, SME Awards and She & Success.

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | Public website, Next.js 15. Same design and same web addresses as before | `blackbusinessmagazine.ca` |
| `apps/cms` | CMS, Payload 3 (login required) | `cms.blackbusinessmagazine.ca` |
| `packages/shared` | Data contracts between the two | |

Database, users, form entries and pictures live in the site's own Supabase project (**Black Business**, ca-central-1, bucket `media`).

## What editors can change in the CMS

- **Articles**, **Media**, **Events**
- **Homepage**: lead article, interviews, featured stories and filter buttons, topic blocks, texts, topic cards
- **Pages**: About Us, Podcast, Contact Us, Subscription, Our Authors (built from page sections)
- **Resource pages**: the 27 organisations on `/resources/`
- **Advertise page**: texts, audience numbers (hidden until filled in), media kit link
- **Menus**: main menu and footer columns
- **Site settings**: logo, social links, newsletter texts, sidebar ad (300×250), homepage banner (970×250), pinned magazine issue
- **Inbox** (newsletter, contact and advertising forms), **Subscribers**, Categories, Tags, Authors, Users, Redirects, Activity log

The magazine cover and "Read the latest issue" links always follow the newest Black Business issue on read.canadiansme.ca.

## Go live

1. **Supabase**, project *Black Business*: Connect › Session pooler string → `DATABASE_URL`. Storage › new **public** bucket `media`; Storage › S3 Connection › new access key.
2. **Load the content**: add the GitHub secrets `DATABASE_URL`, `SUPABASE_URL`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, then Actions › *Load content* › Run workflow.
3. **AWS Amplify**: two apps from this repo, monorepo roots `apps/cms` and `apps/web` (`amplify.yml`).
   - CMS: `DATABASE_URL`, `PAYLOAD_SECRET` (random, 32+), `NEXT_PUBLIC_SERVER_URL` (CMS address), `NEXT_PUBLIC_SITE_URL=https://blackbusinessmagazine.ca`, `WEBSITE_URL` (website address), `CORS_ORIGINS` (website address), `SUPABASE_URL`, `S3_BUCKET=media`, `S3_ENDPOINT`, `S3_REGION=ca-central-1`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `FORMS_SECRET` (random, 32+). Optional: `SMTP_USER`, `SMTP_PASS`, `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID`, `CRON_SECRET`, `ANTHROPIC_API_KEY`.
   - Website: `CMS_URL`, `SITE_URL` (website address), `FORMS_SECRET` (same as the CMS), `SUPABASE_URL`, `SITE_NOINDEX=true` until go-live. Optional: `GA_ID`, `META_PIXEL_ID`, `GOOGLE_SITE_VERIFICATION`.
4. Open `<cms>/admin` at once and create the first account (it becomes Admin).
5. **DNS switch**, after checking the site: point the domain at the website app, set `SITE_URL=https://blackbusinessmagazine.ca` and `SITE_NOINDEX=false`, redeploy, submit `/sitemap.xml` in Search Console.

## Run it locally

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env   # DATABASE_URL (local Postgres), PAYLOAD_SECRET, FORMS_SECRET; empty S3_BUCKET
cp apps/web/.env.example apps/web/.env   # CMS_URL=http://localhost:3000, same FORMS_SECRET
pnpm migrate && pnpm seed
pnpm dev                                 # CMS :3000/admin · website :3001
```

`pnpm seed` reads `apps/cms/seed-files` (the content moved off WordPress) and only adds what is missing.
