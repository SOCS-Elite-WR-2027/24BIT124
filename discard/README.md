# DISCARD — Smart Disaster Management App

DISCARD is an Expo/React Native TypeScript app for disaster alerts, emergency SOS, crowdsourced disaster reports, an interactive map, shelter discovery, and role-based response dashboards.

## Current status

The first working version is implemented:

- Onboarding, email login, OTP screen, registration, and protected routes
- Home dashboard with a prominent SOS action, weather, alerts, and role shortcuts
- Emergency SOS with category selection, GPS capture, status tracking, and direct phone call
- Disaster reporting with image/video attachment
- Interactive disaster map with filters, search, and shelter/hospital/safe-zone pins
- Shelter finder with capacity, facilities, and directions
- Alerts list and alert details with safety instructions
- Notifications, settings, safety guidelines, admin/rescue/volunteer dashboards
- English, Tamil, and Hindi translations; light/dark/system theme; large-text mode
- Supabase persistence with a clearly labeled local demo fallback

### Important safety behavior

- **Demo Mode** never claims an SOS reached authorities. It says the request was saved locally and tells the user to call emergency services.
- In Supabase mode, the app only says the request was **stored in the backend**. It does **not** claim responders were dispatched.
- Demo records are seeded and labeled. Weather and some map facilities use demo data when live services are not configured.

## Project structure

```text
discard/
├── src/
│   ├── app/                 # Expo Router routes and layouts
│   │   ├── _layout.tsx      # Providers + protected root stack
│   │   ├── (tabs)/          # Home, Map, Report, Alerts, Profile
│   │   └── *.tsx            # Auth and stack screens
│   ├── screens/             # Screen implementations (no routing boilerplate)
│   ├── components/          # Shared UI, charts, map view
│   ├── context/             # AppContext (auth/settings) and DataContext (data)
│   ├── services/            # Supabase, location, media, notifications, weather
│   ├── data/                # Demo database and offline safety guidelines
│   ├── i18n/                # Translation dictionaries
│   ├── theme/               # Colors and typography tokens
│   ├── types/               # Domain models
│   └── constants/           # Emergency numbers and app constants
├── supabase/schema.sql      # Tables, enums, RLS policies, storage bucket
├── app.json                 # Expo config, permissions, deep-link scheme
├── eas.json                 # EAS build profiles
└── .env.example             # Public configuration template
```

Navigation uses **Expo Router**. Every file in `src/app/` is a route; all reusable code stays outside that folder.

## Prerequisites

- Node.js 22 LTS (EAS CLI requires Node 20.18.3+ or 22+; 22 is recommended)
- npm
- Expo CLI (used through `npx`, no global install required)
- For native maps: an Android SDK/emulator or an EAS account. Plain Expo Go does not include `react-native-maps`.

## Install and run

```bash
cd discard
npm install
cp .env.example .env          # macOS/Linux
# Copy-Item .env.example .env # Windows PowerShell
```

Edit `.env` if you want a live backend. Then:

```bash
npm run check                 # typecheck + lint + expo-doctor
npx expo start -c
```

After changing any `EXPO_PUBLIC_*` value, fully reload the app (shake gesture → Reload) and restart Expo with `-c` if needed.

### Native build for maps

```bash
npx expo run:android
```

This generates native folders locally through Continuous Native Generation. Do not hand-edit `android/` or `ios/`.

Alternatively, build an installable APK in the cloud (see **Android build** below).

## Environment variables

Only `EXPO_PUBLIC_*` values are read by the client and they are embedded in plain text in the app bundle. Never put a `service_role` key or any private secret in these variables.

| Variable | Purpose | Leave blank for |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL | Local demo mode |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anon key | Local demo mode |
| `EXPO_PUBLIC_OPENWEATHER_API_KEY` | Live weather on the home dashboard | Clearly labeled demo weather |
| `EXPO_PUBLIC_EAS_PROJECT_ID` | Push token registration | Local-only notifications |
| `EXPO_PUBLIC_EMERGENCY_NUMBER` | Overrides the national helpline number (digits only, default `112`) | `112` |

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run the entire [`supabase/schema.sql`](./supabase/schema.sql) file. It creates tables, enums, indexes, RLS policies, the signup trigger, and the `disaster-media` storage bucket.
3. In **Authentication → Providers**, enable Email. Enable Phone only if you have an SMS provider configured; otherwise use email login or Demo Mode.
4. Copy the project URL and **anon** key into `.env`, then restart Expo.
5. To grant an elevated role, update the profile from SQL (users cannot change their own role):

   ```sql
   update public.users
   set role = 'admin'
   where email = 'admin@example.com';
   ```

   New signups always start as `citizen`; role selection in the app is a request in Supabase mode.

6. The starter `disaster-media` bucket is public-read so `getPublicUrl()` works. Before storing sensitive evidence in production, switch to a private bucket and signed URLs.

If you are upgrading an existing database from before the added team base field, run:

```sql
alter table public.rescue_teams
add column if not exists base_area text not null default 'Field operations';
```

### What syncs to Supabase

Synced: user profiles, SOS requests, disaster reports, shelters, alerts, rescue teams, and volunteer records.

Local/demo-only: volunteer tasks, map facilities, app notifications, weather fallback, and demo email login. These are labeled in the UI or described in this document; they are not represented as live backend features.

## Testing

### Automated checks

```bash
npm run typecheck
npm run lint
npm run doctor
npm run check
```

There is no automated UI test suite yet. Use the checklist below before releasing.

### Manual test checklist

1. Fresh install → onboarding → login → five tabs appear.
2. In Demo Mode, submit an SOS. Confirmation must say it was **not sent to authorities**; verify the direct-call button uses the configured number.
3. Configure Supabase, restart, submit an SOS, and verify the row exists in `emergency_requests`. Confirmation must say **stored in backend**, not "responder dispatched".
4. Submit a report with a photo. Verify it starts as `pending`; verify it as admin and confirm it appears on the map.
5. Open alert details and navigate to shelters and SOS. Check alert filters and empty states.
6. Enable location permission and verify nearby shelters/distances. Deny permission and verify the fallback message.
7. Mark notifications read individually and all at once; reload and verify persistence.
8. Switch language (English/Tamil/Hindi), theme (light/dark/system), and large text; reload and verify persistence.
9. Turn on Airplane Mode: safety guidelines remain readable offline; live weather/map data should be unavailable or clearly labeled demo.
10. Sign in with demo `volunteer`, `rescue_team`, and `admin` roles and verify the corresponding dashboard shortcut.
11. Test deep links such as `discard://login` and `discard://sos`.

## Android build

### EAS cloud build

```bash
npx eas-cli@latest login
npx eas-cli@latest init          # first time only; writes projectId to app.json
npm run build:android:preview    # internal APK with distribution: internal
npm run build:android:production # production AAB
```

`eas.json` defines `preview` (shareable APK) and `production` (app-bundle) profiles. Public build-time values such as `EXPO_PUBLIC_EMERGENCY_NUMBER` may be placed in the profile `env`; use EAS environment variables in the dashboard for anything environment-specific.

To submit the latest production build to Google Play:

```bash
npx eas-cli@latest build:submit --platform android --latest --profile production
```

### Local build

```bash
npx expo run:android
```

Android Studio with the Android SDK and a device/emulator are required.

## Known limitations

- Demo email login accepts a seeded email or infers a role from the address. It is for demonstration only.
- In Supabase mode, elevated roles require server-side/admin approval; the app cannot self-assign `admin` or `rescue_team`.
- Volunteer tasks, map facilities, and app notifications are local/demo data and are not backed by tables in `schema.sql`.
- Remote push notifications require a real device, an EAS project ID, and platform push credentials (FCM/APNs).
- Disaster media uses a public-read starter bucket; use signed URLs for sensitive evidence.
- Weather uses OpenWeather when configured and clearly labeled demo conditions otherwise.
- `react-native-maps` requires a native build; Expo Go is not sufficient for the native map.

## Troubleshooting

- **`npm install` reports ERESOLVE:** retry with `npm install --legacy-peer-deps`.
- **Map is blank or missing:** confirm you are in a dev/production build, not Expo Go, and that location permission was granted.
- **Still in Demo Mode after adding `.env`:** confirm the variable names start with `EXPO_PUBLIC_`, restart Expo with `-c`, and fully reload the app.
- **Supabase writes fail with RLS errors:** confirm the user signed in through Supabase Auth and that `schema.sql` was applied completely.
- **Lint/typecheck drift:** run `npm run check` before committing.

## License

See [LICENSE](./LICENSE).
