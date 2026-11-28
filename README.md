# SpendWise

A clean personal expense tracker built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Getting started

1. Install Node.js 20+.
2. Create two Supabase projects: `spendwise-dev` and `spendwise-prod`.
3. Copy `.env.example` to `.env.local` and enter the **development** project URL and publishable key.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Run the app:

   ```bash
   npm run dev
   ```

6. Apply the SQL migration in `supabase/migrations/0001_initial_schema.sql` to the Development project's SQL Editor. Repeat for Production only after reviewing/testing the schema.

## Environment configuration

Use development credentials in `.env.local` (never commit this file). Configure Vercel Preview variables to point to Dev, and Vercel Production variables to point to Prod.

- `NEXT_PUBLIC_APP_ENV`: development or production
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## Important

The dashboard currently uses illustrative sample data. Database integration, authentication and transaction CRUD are subsequent implementation steps. Do not use real financial data until those features and security policies have been tested.


By Divya Gupta