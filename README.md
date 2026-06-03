[README.md](https://github.com/user-attachments/files/28558782/README.md)
# IHOP Weekly Operations Evaluation — Cloudflare Pages

This is a React/Vite app prepared for Cloudflare Pages.

## Important
This version uses browser localStorage. That means saved evaluations stay on the same phone/computer/browser where they were created.

If you need all stores to share the same cloud database, the next version needs a Cloudflare Worker + D1 or KV backend.

## Local test

```bash
npm install
npm run dev
```

Open the local URL Vite shows.

## Cloudflare Pages settings

- Framework preset: React / Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` unless this app is inside a subfolder

## Deploy from GitHub

1. Create a new GitHub repository.
2. Upload/push all files from this folder.
3. In Cloudflare, go to Workers & Pages.
4. Create application > Pages > Import an existing Git repository.
5. Select the GitHub repo.
6. Use:
   - Production branch: `main`
   - Build command: `npm run build`
   - Build output directory: `dist`
7. Deploy.

## Update app later

Edit files, commit/push to GitHub, and Cloudflare Pages will rebuild automatically.
