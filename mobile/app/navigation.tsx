import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import CommunityScreen from '../screens/CommunityScreen';
import JournalScreen from '../screens/JournalScreen';
import ResourcesScreen from '../screens/ResourcesScreen';
import AITherapistScreen from '../screens/AITherapistScreen';
import BreatheScreen from '../screens/BreatheScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import RelationshipScreen from '../screens/RelationshipScreen';
import ConsentScreen from '../screens/ConsentScreen';
import TaggingScreen from '../screens/TaggingScreen';
import { useApp } from '../contexts/AppContext';

// Define our navigator parameter lists
type RootStackParamList = {
  Main: undefined;
  AITherapist: undefined;
  Breathe: undefined;
  Onboarding: undefined;
};

type OnboardingStackParamList = {
  Welcome: undefined;
  Explanation: undefined;
  Relationship: undefined;
  Consent: undefined;
  Tagging: undefined;
};

type TabParamList = {
  Home: undefined;
  Community: undefined;
  Journal: undefined;
  Resources: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createStackNavigator<RootStackParamList>();
const OnboardingStack = createStackNavigator<OnboardingStackParamList>();

// Tab navigator for the main app screens
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          
          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Community') {
            iconName = 'people';
          } else if (route.name === 'Journal') {
            iconName = 'book';
          } else if (route.name === 'Resources') {
            iconName = 'heart';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#A99ED1', // Primary color
        tabBarInactiveTintColor: '#5C5C5C', // Neutral-medium color
        headerShown: true,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Journal" component={JournalScreen} />
    </Tab.Navigator>
  );
}

// Import our new explanation screen
import ExplanationScreen from '../screens/ExplanationScreen';

// Onboarding stack navigator
function OnboardingNavigator() {
  return (
    <OnboardingStack.Navigator screenOptions={{ headerShown: false }}>
      <OnboardingStack.Screen name="Welcome" component={OnboardingScreen} />
      <OnboardingStack.Screen name="Explanation" component={ExplanationScreen} />
      <OnboardingStack.Screen name="Relationship" component={RelationshipScreen} />
      <OnboardingStack.Screen name="Consent" component={ConsentScreen} />
      <OnboardingStack.Screen name="Tagging" component={TaggingScreen} />
    </OnboardingStack.Navigator>
  );
}

// Main navigation component
export default function Navigation() {
  const { isOnboarding } = useApp();
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
      ) : (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen 
            name="AITherapist" 
            component={AITherapistScreen} 
            options={{
              headerShown: true,
              title: 'AI Therapist',
              headerTintColor: '#A99ED1'
            }}
          />
          <Stack.Screen 
            name="Breathe" 
            component={BreatheScreen} 
            options={{
              headerShown: false
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}