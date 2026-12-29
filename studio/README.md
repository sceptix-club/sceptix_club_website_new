# Sceptix Studio

Use Node 22.12+ and npm from this folder. The Astro app runs separately.

1. Run `npm ci` and copy `.env.example` to `.env`.
2. Set both values locally using the club's intended Sanity project and dataset.
   Keep credentials, project identifiers and environment values out of Git and tickets.
3. Run `npx sanity login`, then `npm run dev`. Open the printed URL and sign in.
   If the origin is blocked, have a project admin allow the local Studio origin with credentials.
4. Confirm the target dataset before running `npm run seed` with write access.
   This creates the Home singleton, five Domains, five sample Projects and six
   clearly labeled sample Members (two per Group) in one transaction. Repeating it
   skips existing seed IDs, including edited records. Manually created documents
   with other IDs are independent. Check the printed rows against `scripts/domains.ts`,
   `scripts/home.ts`, `scripts/members.ts` and `scripts/projects.ts`.
   The seed also creates two sample Events with placeholder posters. On the
   first run their dates fall 30 days before and after the current India date.
   Existing seed dates are preserved on later runs.
5. In Studio, open Domain and Member. Try publishing records with blank required
   text, a tagline over 120 characters, a missing image, an invalid email or link,
   an invalid Group, or an invalid order. Resolve the validation errors or discard
   the test drafts.

Run `npm run check` and `npm run build` to verify the Studio locally.
For a complete list, query Sanity with GROQ:

```groq
*[_type == "domain"] | order(displayOrder asc){name, tagline, displayOrder}
```

For the sample Members:

```groq
*[_type == "member"] | order(group asc, displayOrder asc){name, role, group, displayOrder}
```

Studio validates editor input. Direct API writes bypass Studio rules, so review
the seed values before running the script.
