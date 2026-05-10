# PokéTrainer — Elite Trainer Interface

A next-level Angular Pokémon Trainer app with a cyberpunk/dark aesthetic.

## 🚀 Quick Start

### Prerequisites
- Node.js (LTS) — https://nodejs.org
- Angular CLI v17

### Install & Run

```bash
# 1. Install Angular CLI globally (if not already)
npm install -g @angular/cli@17

# 2. Navigate to project folder
cd pokemon-trainer

# 3. Install dependencies
npm install

# 4. Start dev server
ng serve

# 5. Open browser at:
# http://localhost:4200
```

## 🎮 Features

### Landing Page
- Cyberpunk login screen with animated particles, rings, and scanlines
- Register as a Trainer — saves to localStorage + Trainer API
- Redirect guard: already logged in? Auto-redirect to Catalogue

### Pokémon Catalogue (`/catalogue`)
- Lists first 151 Pokémon with official artwork
- **One-click CATCH/RELEASE** — catches with animation, visual pulse burst
- Collected Pokémon get a green glowing Pokéball badge
- Search by name/ID
- Filter: ALL | COLLECTED | UNCAUGHT
- Progress bar shows collection %
- SessionStorage caching (no repeated API calls)
- Pokémon data from https://pokeapi.co

### Trainer Page (`/trainer`)
- View all your collected Pokémon in a glowing card grid
- Floating animation on Pokémon images
- Dynamic rank system: NOVICE → ROOKIE → ACE → ELITE → MASTER
- One-click RELEASE button
- Route guard: requires login

## 🔒 Route Guards
- `/catalogue` and `/trainer` require `trainer_name` in localStorage
- Unauthorized access redirects to `/`

## 🎨 Design
- **Font**: Orbitron (display), Rajdhani (body), Share Tech Mono (code)
- **Theme**: Dark cyberpunk with cyan (#00e5ff) primary
- **Effects**: Grid overlay, scanlines, particles, neon glows, clip-path polygons
- **Animations**: Float, pulse, energy rings, pokeball spin, shimmer

## 📦 Deploy to Heroku

```bash
npm install -g heroku
ng build --configuration production
heroku create your-app-name
# Follow: https://gitlab.com/javascript-project-examples/heroku-deployment-guides/-/blob/main/guides/heroku-angular-deployment.md
```

## 🔗 APIs Used
- **PokeAPI**: https://pokeapi.co/api/v2/pokemon?limit=151
- **Trainer API**: https://noroff-pokeapi.herokuapp.com/api/v1

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── landing/        # Login screen
│   │   ├── catalogue/      # Pokémon grid + catch/release
│   │   ├── trainer/        # Your collected Pokémon
│   │   └── navbar/         # Top navigation
│   ├── services/
│   │   ├── pokemon-api.service.ts   # PokeAPI calls
│   │   ├── trainer-api.service.ts   # Noroff Trainer API
│   │   └── trainer-state.service.ts # App state (signals)
│   ├── guards/
│   │   └── auth.guard.ts   # Route protection
│   ├── models/
│   │   └── pokemon.model.ts
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── styles.css              # Global cyberpunk styles
└── index.html
```
