# StampZ 🛂

**Your profile is your passport.**

StampZ is a social "Letterboxd for countries". Stamp the countries you have visited, keep a wishlist of the ones you want to see, rate and review them, share photos, and follow other travellers to learn from people who have already been where you are going.

**Live demo:** https://stampz-project.vercel.app

<table>
  <tr>
    <td><img src="docs/landing.png" alt="Landing page" width="400" height="300"></td>
    <td><img src="docs/map.png" alt="Countries map view" width="400" height="300"></td>
  </tr>
  <tr>
    <td><img src="docs/passport.png" alt="Passport profile" width="400" height="300"></td>
    <td><img src="docs/country.png" alt="Country page" width="400" height="300"></td>
  </tr>
</table>

---

## Features

**Stamping**⭕
- Every country is a boarding-pass style ticket (flag, code, name, rating, stamp button)
- One button, three states: **visited** (solid stamp) → **wishlist** (faded stamp) → **none**
- Optimistic UI: the stamp responds instantly and rolls back if the server fails

**Discover**🌐
- Search (works in English and Azerbaijani), filter (All / Visited / Wishlist / Not stamped) and sort
- Interactive world map: stamped countries are coloured, hover or tap a country to see its ticket
- Each country page shows its location on a map, ratings, reviews, photos and which travellers have been there or want to go

**Social**💬
- Sign in with Google (guests can browse, signing in is only needed to act)
- Follow other users, find them through the People search page, share your profile with a link
- Public profiles are designed as a two-page passport with tabs: Stamps, Wishlist, Lists, Reviews, Followers, Following

**Your content**👤
- Ratings (1-5) and written reviews, one per user per country
- Custom lists ("Road trip 2027", "Beaches", ...)
- Photo posts on country pages (up to 10 per user per country)
- Private city map per country: pin cities as visited or want-to-go (Leaflet + OpenStreetMap)
- Profile editing with avatar upload

**Platform**💻📱
- English and Azerbaijani UI with a language switch (localized country names too)
- Light and dark theme
- Responsive layout with a floating bottom navigation on mobile
- Installable as a PWA

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS v4, React Router |
| Maps | react-simple-maps (world map), Leaflet + OpenStreetMap + Nominatim (city map) |
| i18n | react-i18next, i18n-iso-countries |
| Backend | Node.js, Express |
| Database | PostgreSQL on Supabase, accessed with Prisma 6 |
| Auth | Supabase Auth (Google OAuth); backend verifies the Bearer token on protected routes |
| Storage | Supabase Storage (`avatars`, `posts` buckets) |
| Security | helmet, express-rate-limit, CORS allow-list, JSON body size limit, input validation |
| Deploy | Vercel (frontend), Render (backend), Supabase (database, auth, storage) |
| Data | Country data seeded from the REST Countries API |

---

## Architecture

```
Browser (React SPA, Vercel)
   │  Supabase JS: Google sign-in → access token
   │  fetch + Authorization: Bearer <token>
   ▼
Express API (Render)
   │  checkAuth middleware → supabase.auth.getUser(token)
   │  Prisma
   ▼
PostgreSQL (Supabase)
```

- The user id in the database equals the Supabase auth user id, so there is no password field at all.
- Stamping a country runs in a transaction with an advisory lock, so a user can never end up with the same country in both Visited and Wishlist.
- Public endpoints (countries, reviews) need no token; everything that changes data requires one.

## Project structure

```
backend/
  prisma/            schema, migrations, seed script
  src/middleware/    auth (checkAuth)
  src/lib/           Supabase client
  server.js          routes, security middleware, error handling
frontend/
  public/            PWA files, countries.geojson
  src/components/    TicketCard, StampButton, WorldMap, PassportView, Reviews, ...
  src/context/       AuthContext, StampsContext
  src/pages/         Home, Countries, CountryPage, Profile, UserProfile, Users, NotFound
  src/lib/           api client, Supabase client
```

## Author

Built by **Sona Zeynalova** as a solo Full-Stack project.
