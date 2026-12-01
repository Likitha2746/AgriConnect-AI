# AgriConnect AI

AgriConnect AI is a Vite-served web app that brings the farmer and buyer
dashboards, Firebase-backed marketplace, market prices, multilingual assistant,
and transaction tracking into one application.

## Local setup

1. Install Node.js 22.12 or newer.
2. In PowerShell, install the existing dependencies:

   ```powershell
   cd member2-backend
   npm.cmd ci
   ```

3. Copy the root `.env.example` to `.env.local` and fill in the Firebase Web App
   configuration from Firebase Console → Project settings → General → Your apps.
   The environment file is ignored by Git.
4. In Firebase Console, enable Email/Password under Authentication, create
   Firestore, and enable Firebase Storage if crop/profile photo uploads are
   needed.
5. Apply the repository's `firestore.rules` and `storage.rules` in Firebase
   Console before using accounts, listings, bids, or photos.
6. Start the app from `member2-backend`:

   ```powershell
   npm.cmd run dev
   ```

   Open the URL printed by Vite. The root route forwards to
   `member1-fronted/index.html`.

The front-end app uses Firebase Authentication (email/password), stores private
account records in `users`, public farmer profiles in `farmer_profiles`, crop
listings in `crops`, bids/transactions in `bids`, and reported prices in
`market_prices`. Market records are historical references, not live quotes.

## Modules

- `member1-fronted/`: the main home page, registration, login, dashboards,
  marketplace, farmer profile, and price tables.
- `member2-backend/`: shared Firebase setup and Firestore operations used by the
  main application.
- `member3-ai/`: English/Kannada chatbot, Web Speech API microphone input,
  browser text-to-speech, and crop price recommendations. The chatbot uses
  Firestore prices when available and labels its built-in sample data fallback.
- `member4-module/`: transaction history and completion for accepted bids. The
  old standalone demo URL forwards to the integrated transaction page.

## Firebase configuration and security

The `VITE_FIREBASE_*` settings are Firebase **web app** configuration; Vite
includes them in browser code, so they are not secrets. Restrict the Firebase
web API key by allowed APIs and website referrers, and rely on Firebase
Authentication plus the supplied Security Rules to protect data. Never put a
service-account JSON file, Admin SDK private key, or other server credential in
this repository or any `VITE_` variable.

A Firebase web API key was already present in the repository before these
changes. Removing it from the current source does not remove it from Git history.
Review its restrictions and rotate it in Google Cloud if its use is not already
appropriately limited.

Existing browser-local demo accounts/listings are not automatically migrated to
Firebase. Register accounts again in the integrated app.

## Market price import

The seed script writes documents to the real Firestore `market_prices`
collection. It is **not** run by the app, build, or tests. Only run it after
checking the Firebase project, data, and write authorization, and after setting
up Application Default Credentials for an authorized principal:

```powershell
cd member2-backend
$env:AGRI_FIREBASE_PROJECT_ID = "agriconnect-ai-d3023"
$env:AGRI_CONFIRM_MARKET_PRICE_IMPORT = "yes"
npm.cmd run seed:market-prices
```

The script refuses to run without both explicit confirmation values. It uses
Application Default Credentials and never reads a service-account key from this
repository.

## Checks

```powershell
cd member2-backend
npm.cmd run build
npm.cmd run test:ai
```

Microphone input depends on browser support and microphone permission; Web Speech
API access generally requires HTTPS or localhost.
