# Loss Mobile App for App Store Submission

This directory contains the React Native version of the Loss app, built with Expo for easy submission to iOS and Android app stores.

## Requirements

- Node.js 16.0 or later
- Expo CLI
- iOS: Xcode and CocoaPods (for iOS builds)
- Android: Android Studio and Android SDK (for Android builds)

## Setting Up for Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the Expo development server:
   ```bash
   npm start
   ```

3. Use the Expo Go app on your device to scan the QR code, or press 'i' for iOS simulator or 'a' for Android emulator.

## Preparing for App Store Submission

### For iOS App Store

1. Install the Expo Application Services (EAS):
   ```bash
   npm install -g eas-cli
   ```

2. Log in to your Expo account:
   ```bash
   eas login
   ```

3. Configure EAS Build:
   ```bash
   eas build:configure
   ```

4. Build for iOS:
   ```bash
   eas build --platform ios
   ```

5. Submit to App Store:
   ```bash
   eas submit --platform ios
   ```

### For Google Play Store

1. Build for Android:
   ```bash
   eas build --platform android
   ```

2. Submit to Google Play:
   ```bash
   eas submit --platform android
   ```

## App Structure

- `app/`: Navigation and app configuration
- `screens/`: Application screens
- `components/`: Reusable UI components
- `contexts/`: Context providers for state management
- `hooks/`: Custom React hooks
- `assets/`: Images, fonts, and other static assets

## Dependencies

This app uses the following key dependencies:
- React Native
- Expo SDK
- React Navigation
- React Native Paper
- Other dependencies listed in package.json

## Testing

Before submission, ensure to test the app thoroughly on multiple devices to ensure compatibility and proper functionality.

## App Store Assets

App store assets such as screenshots, promotional graphics, and app descriptions should be prepared according to the respective store guidelines.