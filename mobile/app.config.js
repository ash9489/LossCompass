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
    bundleIdentifier: 'com.yourdomain.loss',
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
    package: 'com.yourdomain.loss',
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
      projectId: 'your-project-id'
    }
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