import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Svg, Path } from 'react-native-svg';
import { useApp } from '../contexts/AppContext';

type OnboardingStackParamList = {
  Welcome: undefined;
  Explanation: undefined;
  Relationship: undefined;
  Consent: undefined;
  Tagging: undefined;
};

type OnboardingScreenNavigationProp = StackNavigationProp<OnboardingStackParamList, 'Welcome'>;

export default function OnboardingScreen() {
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Abstract illustration */}
        <View style={styles.illustration}>
          <Svg height="100%" width="100%" viewBox="0 0 200 200">
            <Path 
              fill="#A99ED1" 
              d="M43.7,-69.1C54.4,-62.3,59.5,-46.3,63.6,-31.9C67.7,-17.5,70.8,-4.6,68.2,7C65.7,18.6,57.5,28.9,47.9,36.5C38.2,44.1,27.1,49,15.3,53.5C3.6,58,-8.9,62.1,-19.9,59.4C-30.9,56.7,-40.5,47.2,-48.8,36.6C-57.1,26,-64.2,14.3,-66.6,1C-69,-12.3,-66.9,-27.1,-59,-38.5C-51.1,-49.9,-37.5,-57.8,-24,-62.8C-10.4,-67.8,3.2,-69.8,16.4,-69.4C29.6,-69.1,42.4,-66.4,52.3,-59.8C62.2,-53.2,70.7,-42.6,43.7,-69.1Z" 
              transform="translate(100 100)" 
            />
          </Svg>
        </View>
        
        <Text style={styles.title}>Loss</Text>
        <Text style={styles.subtitle}>A compassionate companion through pregnancy loss</Text>
      </View>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Explanation')}
          accessibilityRole="button"
          accessibilityLabel="Begin onboarding"
        >
          <Text style={styles.buttonText}>Begin</Text>
        </TouchableOpacity>
        
        <Text style={styles.footerText}>
          A safe space to heal, connect, and be heard
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
    padding: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: 'hidden',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '300',
    color: '#5B4B8A', // primary-dark color
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#3D3D3D', // neutral-dark color
    textAlign: 'center',
    maxWidth: 280,
  },
  footer: {
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#A99ED1', // primary color
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  footerText: {
    textAlign: 'center',
    color: '#747474', // neutral-medium color
    fontSize: 14,
    marginTop: 16,
  },
});