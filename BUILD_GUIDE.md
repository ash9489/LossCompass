# Loss App - Mobile Build Guide

## Project Structure

```
loss-app/
├── client/          # Web app (React + Vite)
├── server/          # Backend API (Express + PostgreSQL)
├── shared/          # Shared types and schemas
├── expo-app/        # Mobile app (Expo SDK 51, JavaScript)
├── mobile/          # Mobile app (Expo SDK 50, TypeScript)
├── website/         # Marketing/landing page (static HTML)
└── marketing/       # App Store compliance pages
```

## Quick Start - Web App

```bash
npm install
npm run dev
```

The web app runs on port 5000 with the API server.

## Quick Start - Mobile App (expo-app)

The `expo-app/` directory is the primary mobile build target.

### 1. Install Dependencies

```bash
cd expo-app
npm install
```

### 2. Set Your Backend URL

Set the environment variable before starting:

```bash
# For local development (default):
export EXPO_PUBLIC_API_URL=http://localhost:5000

# For production (replace with your deployed URL):
export EXPO_PUBLIC_API_URL=https://your-app.replit.app
```

### 3. Run in Development

```bash
npx expo start
```

- Scan the QR code with Expo Go on your phone
- Press `a` for Android emulator
- Press `i` for iOS simulator

### 4. Build for App Stores

First, install EAS CLI:

```bash
npm install -g eas-cli
eas login
```

#### Android (APK for testing)

```bash
eas build --platform android --profile preview
```

#### Android (Play Store)

```bash
eas build --platform android --profile production
```

#### iOS (App Store)

```bash
eas build --platform ios --profile production
```

### 5. Submit to Stores

#### Android

```bash
eas submit --platform android
```

You'll need a Google Play Console account and service account key.

#### iOS

Update `eas.json` with your Apple credentials:

```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "your@email.com",
        "ascAppId": "your-app-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

Then run:

```bash
eas submit --platform ios
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| DATABASE_URL | PostgreSQL connection string | Backend |
| OPENAI_API_KEY | OpenAI API key for AI chat | Backend |
| EXPO_PUBLIC_API_URL | Backend URL for mobile app | Mobile |

## Mobile App Screens

- **Home** - Welcome screen with quick actions
- **AI Therapist** - AI-powered compassionate chat
- **Community** - Anonymous community sharing
- **Resources** - Wellness tools and breathing exercises
- **Profile** - User settings
- **Journal** - Private mood tracking
- **Breathe** - Guided breathing exercises
- **Wellness** - Grounding and relaxation tools

## App Store Info

- **Bundle ID**: com.lossapp.support
- **App Name**: Loss
- **Background Color**: #FFFBF5 (warm cream)
- **Theme Colors**: Soft purple, sage green, dusty rose

## Marketing Website

The `website/` directory contains a static landing page with:
- Privacy Policy (privacy.html)
- Terms of Service (terms.html)
- Main landing page (index.html)

These are required for App Store submission.
