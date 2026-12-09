# PunkVault

A modern punk music community forum inspired by classic underground sites like the old RapVault.

Built with Next.js, React, Tailwind CSS, and PostgreSQL (via Drizzle).

## Features

- User registration and login (real accounts with usernames + passwords)
- Sticky display name for guests (saved in a cookie)
- Thread viewing and posting
- Reply system
- Search
- Dark, high-contrast punk aesthetic with red category headers and classic banner style

## Deploying to Netlify + Neon (recommended free stack)

1. **Create a free Neon Postgres database**
   - Go to [neon.tech](https://neon.tech) and create a free project.
   - Copy the connection string (it looks like `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`).

2. **Push this code to GitHub**
   - Create a new repo and push the project folder.

3. **Connect to Netlify**
   - In Netlify, choose “Import from Git” and select the repo.
   - Build command: `npm run build`
   - Publish directory: leave as default (Netlify’s Next.js runtime handles it).

4. **Add the environment variable**
   - In Netlify → Site settings → Environment variables, add:
     - `DATABASE_URL` = your Neon connection string

5. **Deploy**
   - Netlify will build and deploy. The first load will seed the database with starter categories, forums, and sample threads.

6. **Point rapvault.net at it**
   - In Netlify, add the custom domain `rapvault.net`.
   - Update the DNS records at your domain registrar to point to Netlify (Netlify gives you the exact records).

## Local development

```bash
# Install dependencies
npm install

# Create a .env file with:
# DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/punkvault

npm run dev
```

## Notes

- This version uses a simple display-name system (no full accounts/passwords yet). It’s functional for a community archive and can be upgraded later with real auth (NextAuth, Clerk, etc.).
- No piracy links — discussion and legal listening recommendations only.
- The seed data creates realistic starter content the first time the site runs against an empty database.
