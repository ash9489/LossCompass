import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AppProvider } from './contexts/AppContext';
import Navigation from './app/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <NavigationContainer>
          <Navigation />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}