import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { Checkbox } from 'react-native-paper';

type OnboardingStackParamList = {
  Welcome: undefined;
  Relationship: undefined;
  Consent: undefined;
  Tagging: undefined;
};

type ConsentScreenNavigationProp = StackNavigationProp<OnboardingStackParamList, 'Consent'>;

export default function ConsentScreen() {
  const navigation = useNavigation<ConsentScreenNavigationProp>();
  const [isChecked, setIsChecked] = useState(false);
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#3D3D3D" />
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Before we begin</Text>
        
        <View style={styles.cards}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>AI Support</Text>
            <Text style={styles.cardText}>
              Loss uses AI to provide compassionate, immediate support. While powerful, it's not a replacement for professional therapy.
            </Text>
          </View>
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Privacy</Text>
            <Text style={styles.cardText}>
              Your conversations and journal entries are private. Community sharing is always anonymous and optional.
            </Text>
          </View>
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Resources</Text>
            <Text style={styles.cardText}>
              We'll provide helpful resources specific to your situation and needs.
            </Text>
          </View>
        </View>
        
        <View style={styles.checkboxContainer}>
          <Checkbox
            status={isChecked ? 'checked' : 'unchecked'}
            onPress={() => setIsChecked(!isChecked)}
            color="#A99ED1" // primary color
          />
          <Text style={styles.checkboxLabel}>
            I understand and consent to using Loss and its AI-powered features
          </Text>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.button,
            !isChecked && styles.buttonDisabled
          ]}
          disabled={!isChecked}
          onPress={() => navigation.navigate('Tagging')}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
    padding: 24,
  },
  header: {
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 24,
    color: '#5B4B8A', // primary-dark color
    marginBottom: 24,
  },
  cards: {
    gap: 16,
    marginBottom: 24,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: '#3D3D3D', // neutral-dark color
    lineHeight: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  checkboxLabel: {
    marginLeft: 8,
    fontSize: 14,
    color: '#3D3D3D',
    flex: 1,
  },
  footer: {
    marginTop: 24,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#A99ED1', // primary color
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});