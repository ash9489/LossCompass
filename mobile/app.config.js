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
    apiUrl: 'https://bb11f985-ff88-451d-a45d-0ba9d8a042a2-00-254odv5ljsjbx.picard.replit.dev/api'
  },
  plugins: [
    'expo-camera',
    'expo-image-picker',
    'expo-file-system',
    'expo-location'
  ],
  updates: {
    fallbackToCacheTimeout: 0
  }
};