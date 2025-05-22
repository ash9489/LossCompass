import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

type OnboardingStackParamList = {
  Welcome: undefined;
  Explanation: undefined;
  Relationship: undefined;
  Consent: undefined;
  Tagging: undefined;
};

type RelationshipScreenNavigationProp = StackNavigationProp<OnboardingStackParamList, 'Relationship'>;

export default function RelationshipScreen() {
  const navigation = useNavigation<RelationshipScreenNavigationProp>();
  const { setSelectedRelationship } = useApp();
  
  const handleRelationshipSelect = (relationship: 'mother' | 'father' | 'other') => {
    setSelectedRelationship(relationship);
    navigation.navigate('Consent');
  };
  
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
      
      <View style={styles.content}>
        <Text style={styles.title}>Who are you grieving for?</Text>
        <Text style={styles.subtitle}>
          This helps us better support your specific journey. All information is private.
        </Text>
        
        <View style={styles.options}>
          <TouchableOpacity 
            style={styles.optionButton}
            onPress={() => handleRelationshipSelect('mother')}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityLabel="I experienced the loss as a mother"
            accessibilityState={{ checked: false }}
          >
            <View style={styles.optionContent}>
              <Ionicons name="woman-outline" size={20} color="#5B4B8A" style={styles.optionIcon} />
              <Text style={styles.optionText}>I experienced the loss as a mother</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.optionButton}
            onPress={() => handleRelationshipSelect('father')}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityLabel="I experienced the loss as a father"
            accessibilityState={{ checked: false }}
          >
            <View style={styles.optionContent}>
              <Ionicons name="man-outline" size={20} color="#5B4B8A" style={styles.optionIcon} />
              <Text style={styles.optionText}>I experienced the loss as a father</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.optionButton}
            onPress={() => handleRelationshipSelect('other')}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityLabel="Other relationship to the loss"
            accessibilityState={{ checked: false }}
          >
            <View style={styles.optionContent}>
              <Ionicons name="people-outline" size={20} color="#5B4B8A" style={styles.optionIcon} />
              <Text style={styles.optionText}>Other relationship to the loss</Text>
            </View>
          </TouchableOpacity>
        </View>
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
    justifyContent: 'center',
    paddingBottom: 80,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 24,
    color: '#5B4B8A', // primary-dark color
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 32,
    lineHeight: 22,
  },
  options: {
    marginTop: 8,
    gap: 12,
  },
  optionButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5', // neutral-light color
    borderRadius: 12,
    padding: 16,
    paddingVertical: 20,
    // Shadow to provide visual depth without relying on hover states
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    marginRight: 12,
  },
  optionText: {
    fontSize: 16,
    color: '#3D3D3D', // neutral-dark color
    fontWeight: '500',
    flex: 1,
  },
});