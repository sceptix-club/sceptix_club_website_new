# Sceptix Studio

Use Node 22.12+ and npm from this folder. The Astro app runs separately.

1. Run `npm ci` and copy `.env.example` to `.env`.
2. Set both values locally using the club's intended Sanity project and dataset.
   Keep credentials, project identifiers and environment values out of Git and tickets.
3. Run `npx sanity login`, then `npm run dev`. Open the printed URL and sign in.
   If the origin is blocked, have a project admin allow the local Studio origin with credentials.
4. Confirm the target dataset before running `npm run seed` with write access.
   This creates the Home singleton, five Domain documents and three Statistics
   in one transaction. Repeating it
   skips existing seed IDs, including edited records. Manually created documents
   with other IDs are independent. Check the printed rows against `scripts/domains.ts`,
   `scripts/home.ts` and `scripts/statistics.ts`.
5. In Studio, open Domain. Try publishing a new record with blank text or an
   invalid order. Resolve the validation errors or discard the test draft.

Run `npm run check` and `npm run build` to verify the Studio locally.
For a complete list, query Sanity with GROQ:

```groq
*[_type == "domain"] | order(displayOrder asc){name, tagline, displayOrder}
```

Studio validates editor input. Direct API writes bypass Studio rules, so review
the seed values before running the script.
