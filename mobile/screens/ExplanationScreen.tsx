import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';

type OnboardingStackParamList = {
  Welcome: undefined;
  Explanation: undefined;
  Relationship: undefined;
  Consent: undefined;
  Tagging: undefined;
};

type ExplanationScreenNavigationProp = StackNavigationProp<OnboardingStackParamList, 'Explanation'>;

export default function ExplanationScreen() {
  const navigation = useNavigation<ExplanationScreenNavigationProp>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Welcome to Loss</Text>
        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>What is Loss?</Text>
          <Text style={styles.cardText}>
            Loss is a safe space for parents who have experienced pregnancy loss.
            Our app provides compassionate support through several key features:
          </Text>
          
          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.iconText}>🤖</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>AI Companion</Text>
              <Text style={styles.featureText}>
                A supportive AI that listens and responds with empathy, providing 24/7 emotional support.
              </Text>
            </View>
          </View>
          
          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.iconText}>👥</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Community</Text>
              <Text style={styles.featureText}>
                Share anonymously and connect with others who understand what you're going through.
              </Text>
            </View>
          </View>
          
          <View style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.iconText}>📓</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Journal</Text>
              <Text style={styles.featureText}>
                A private space to express your feelings and track your healing journey.
              </Text>
            </View>
          </View>
        </View>
      </View>
      
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Relationship')}
          accessibilityRole="button"
          accessibilityLabel="Continue to next screen"
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#5B4B8A',
    marginBottom: 24,
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#5B4B8A',
    marginBottom: 16,
  },
  cardText: {
    fontSize: 16,
    color: '#3D3D3D',
    lineHeight: 24,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0EDF9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 20,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#5B4B8A',
    marginBottom: 4,
  },
  featureText: {
    fontSize: 14,
    color: '#5C5C5C',
    lineHeight: 20,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  button: {
    backgroundColor: '#A99ED1',
    borderRadius: 30,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});