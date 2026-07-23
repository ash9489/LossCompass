# Loss App — iOS App Store Submission Guide

## Before You Start

You'll need:
- Apple Developer account (paid, $99/year)
- Your **Apple ID email**
- Your **Team ID** — find it at developer.apple.com → Account → Membership
- Your **App Store Connect App ID** — create the app record first (see Step 2)

---

## Step 1 — Install EAS CLI on your computer

```bash
npm install -g eas-cli
eas login
```

Log in with your Apple Developer Apple ID.

---

## Step 2 — Create the App Record in App Store Connect

1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. Click **+** → **New App**
3. Fill in:
   - **Platform**: iOS
   - **Name**: Loss
   - **Bundle ID**: `com.lossapp.support`
   - **SKU**: `lossapp2024` (any unique string)
4. After creating the app, note your **App ID** from the URL (the long number at the end)

---

## Step 3 — Fill in your credentials

Open `eas.json` and replace the placeholders:

```json
"ios": {
  "appleId": "you@youremail.com",
  "ascAppId": "1234567890",
  "appleTeamId": "ABCDE12345"
}
```

---

## Step 4 — Set your production API URL

The app needs to point to your deployed backend. Open `app.config.js` and update:

```js
apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://YOUR_DEPLOYED_APP.replit.app'
```

Replace `YOUR_DEPLOYED_APP.replit.app` with your actual Replit deployment URL.

Or set it as an environment variable before building:

```bash
export EXPO_PUBLIC_API_URL=https://your-app.replit.app
```

---

## Step 5 — Install dependencies

```bash
cd expo-app
npm install
```

---

## Step 6 — Build for the App Store

```bash
eas build --platform ios --profile production
```

- EAS will prompt you for your Apple credentials the first time
- It will handle signing certificates and provisioning profiles automatically
- The build runs in the cloud — you don't need Xcode
- Build typically takes 15–30 minutes
- You'll get a download link when it's done

---

## Step 7 — Submit to the App Store

```bash
eas submit --platform ios --latest
```

This uploads the build you just made directly to App Store Connect.

---

## Step 8 — Complete the App Store listing

In [App Store Connect](https://appstoreconnect.apple.com):

1. **App Information** — fill in description, keywords, support URL
2. **Pricing** — set to Free
3. **Screenshots** — required sizes: 6.5" (iPhone 14 Pro Max) and 5.5" (iPhone 8 Plus)
4. **App Privacy** — declare data types collected (see note below)
5. **Review Information** — add demo account if reviewer needs to log in
6. **Submit for Review**

### Privacy declarations for this app
In App Store Connect → App Privacy, you will need to declare:
- **Contact Info** (email/username) — collected, linked to user, required
- **User Content** (journal entries, community posts) — collected, linked to user
- **Health & Fitness** (emotional state/mood) — collected, linked to user
- **Identifiers** (user ID) — collected, linked to user

---

## App Details Reference

| Field | Value |
|-------|-------|
| Bundle ID | `com.lossapp.support` |
| App Name | Loss |
| Version | 1.0.0 |
| EAS Project ID | `5e2aaace-e40c-4480-8d00-431f61458666` |
| Privacy Policy URL | Your deployed URL + `/privacy` or use `marketing/` pages |
| Support URL | Your contact email or website |

---

## Known Issues

- **AI chat uses a placeholder user ID** in the mobile app. Users can browse and use most features, but the AI conversation history is not tied to their account in the mobile app. This should be resolved before a public launch by implementing mobile authentication.

---

## Useful Links

- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Apple Developer Portal](https://developer.apple.com/account)
