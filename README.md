# Progress Companion

A fitness tracking application for logging workouts, meals and body measurements. It also includes AI-assisted food photo analysis, progress insights and community features.

The web application uses Next.js and TypeScript, with Supabase for its backend services. The repository includes mobile configuration for Expo and Capacitor.

## Source layout

- [src/app](src/app/) — pages and API routes, including workout, nutrition and photo analysis.
- [src/lib](src/lib/) — shared application logic.
- [supabase/migrations](supabase/migrations/) — database changes.
- [docs](docs/) — design and implementation notes.

## Local development

```sh
npm ci
npm run dev
```

The development server uses port 3000. Configure a separate Supabase project and review the database migrations before using the application. Some features require external services.

The package also defines `npm run build`, `npm run lint` and `npm test` (Vitest). These commands have not been rerun as part of this documentation update.

## Local environment configuration

Configure these variables locally or through your hosting provider. Keep database credentials, service-role keys, access tokens, API keys and private VAPID keys server-side; never commit them.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `SUPABASE_ACCESS_TOKEN`
- `GROQ_API_KEY`
- `NEXT_PUBLIC_SENTRY_DSN`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `NEXT_PUBLIC_APP_URL`

AI-generated nutrition estimates are approximate and should not be treated as measured nutritional values.
