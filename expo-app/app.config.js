export default {
  name: 'Loss',
  slug: 'loss-pregnancy-support',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#FFFBF5'
  },
  assetBundlePatterns: [
    '**/*'
  ],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.lossapp.support',
    buildNumber: '1',
    infoPlist: {
      NSCameraUsageDescription: 'This app uses the camera to allow users to upload profile pictures.',
      NSPhotoLibraryUsageDescription: 'This app accesses your photos to let you share them in the community or as journal entries.',
      NSLocationWhenInUseUsageDescription: 'This app may use your location to connect you with nearby support resources.'
    }
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#FFFBF5'
    },
    package: 'com.lossapp.support',
    versionCode: 1
  },
  web: {
    favicon: './assets/favicon.png'
  },
  extra: {
    eas: {
      projectId: '5e2aaace-e40c-4480-8d00-431f61458666'
    },
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://YOUR_DEPLOYED_APP.replit.app'
  },
  plugins: [],
  updates: {
    fallbackToCacheTimeout: 0
  }
};
