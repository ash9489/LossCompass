# Loss Mobile App - End-to-End Testing Guide

## Quick Start for Testing

### Option 1: Expo Go Development Testing (Recommended for Quick Testing)

1. **Install Expo Go on your phone:**
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **From your computer, navigate to the mobile folder:**
   ```bash
   cd mobile
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the development server:**
   ```bash
   npx expo start
   ```

5. **Connect your phone:**
   - Scan the QR code with your phone's camera (iOS) or Expo Go app (Android)
   - The app will load on your device and connect to the backend API

### Option 2: Development Build (Full Native Features)

If you need to test native features or create a standalone app:

1. **Install EAS CLI:**
   ```bash
   npm install -g @expo/eas-cli
   ```

2. **Login to Expo:**
   ```bash
   eas login
   ```

3. **Configure the project:**
   ```bash
   eas build:configure
   ```

4. **Create a development build:**
   ```bash
   # For iOS (requires Apple Developer account)
   eas build --platform ios --profile development

   # For Android
   eas build --platform android --profile development
   ```

5. **Install the build on your device:**
   - iOS: Download from TestFlight or direct install
   - Android: Download APK file and install

## Testing Features

### Authentication Flow
- Welcome screen with app benefits
- Credentials input (username/password)
- Relationship selection (mother/father/other)
- Onboarding tag selection

### Core Features to Test
- **AI Therapist**: Send messages and receive supportive responses
- **Community**: Share anonymously and view others' moderated posts
- **Journal**: Create mood-based journal entries
- **Wellness Tools**: Breathing exercises and grounding techniques
- **Resources**: Access to support articles and professional help

### API Integration
The app connects to the backend defined by `EXPO_PUBLIC_API_URL`
(see `.env.example` and `eas.json`).

Features that use real backend data:
- Community posts (user submissions, shown after moderation)
- AI chat conversations (when OpenAI API key is configured)
- Journal entries (per authenticated user)

### Testing Checklist

#### Basic Navigation
- [ ] App launches without crashes
- [ ] Bottom tab navigation works
- [ ] Screen transitions are smooth

#### Authentication
- [ ] Welcome screen displays correctly
- [ ] Can input credentials
- [ ] Relationship selection works
- [ ] Onboarding completes successfully

#### AI Features
- [ ] Can send messages to AI therapist
- [ ] Receives appropriate responses
- [ ] Chat history persists during session

#### Community
- [ ] Community posts load from the backend
- [ ] Submitting a post enters the moderation queue
- [ ] Content is appropriate and supportive

#### Journal
- [ ] Can select mood
- [ ] Can create journal entries
- [ ] Entries save successfully

#### Wellness Tools
- [ ] Breathing exercise guidance works
- [ ] Timer functionality operates correctly
- [ ] Instructions are clear and helpful

### Troubleshooting

**App won't load:**
- Check internet connection
- Ensure backend server is running
- Try refreshing the Expo Go connection

**API errors:**
- Check network connectivity
- Verify backend server is accessible
- Look for error messages in the app

**Build issues:**
- Ensure all dependencies are installed
- Check Expo CLI is up to date
- Verify EAS project configuration

### Backend Dependencies

The mobile app requires the backend server to be running for full functionality:
- Community endpoint for user-submitted, moderated posts
- AI chat endpoint for therapeutic conversations
- User authentication and data persistence

Make sure the web backend is deployed and accessible before testing mobile features.

## Contact for Issues

If you encounter issues during testing:
1. Check the console logs in Expo Go
2. Verify backend API endpoints are responding
3. Test individual features in isolation
4. Report specific error messages with steps to reproduce