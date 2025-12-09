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
    versionCode: 1,
    permissions: [
      'CAMERA',
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'ACCESS_FINE_LOCATION'
    ]
  },
  web: {
    favicon: './assets/favicon.png'
  },
  extra: {
    eas: {
      projectId: 'loss-app-mobile'
    },
    // Set EXPO_PUBLIC_API_URL environment variable to your backend URL
    // For local development: http://localhost:5000/api
    // For production: https://your-replit-app.replit.app/api
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api'
  },
  plugins: [],
  updates: {
    fallbackToCacheTimeout: 0
  }
};