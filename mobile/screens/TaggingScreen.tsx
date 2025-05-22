import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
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

type TaggingScreenNavigationProp = StackNavigationProp<OnboardingStackParamList, 'Tagging'>;

const TAGS = [
  "Miscarriage",
  "Stillbirth",
  "Ectopic pregnancy",
  "Blighted ovum",
  "Medical termination",
  "Infant loss",
  "Recurrent loss",
  "First trimester",
  "Second trimester",
  "Third trimester",
  "Recent (< 3 months)",
  "Few months (3-6 months)",
  "Last year (6-12 months)",
  "Past year (> 12 months)",
  "Partner support",
  "Family support",
  "Work concerns",
  "Trying again",
  "Physical recovery",
  "Emotional healing"
];

export default function TaggingScreen() {
  const navigation = useNavigation<TaggingScreenNavigationProp>();
  const { selectedTags, toggleTag, finishOnboarding } = useApp();
  
  const handleFinish = () => {
    finishOnboarding();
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
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>What would you like support with?</Text>
        <Text style={styles.subtitle}>
          Select any topics that apply to your experience. This helps us personalize your support.
        </Text>
        
        <View style={styles.tagsContainer}>
          {TAGS.map(tag => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tag,
                selectedTags.includes(tag) && styles.tagSelected
              ]}
              onPress={() => toggleTag(tag)}
              activeOpacity={0.8}
              accessibilityRole="checkbox"
              accessibilityLabel={tag}
              accessibilityState={{ checked: selectedTags.includes(tag) }}
            >
              <View style={styles.tagContent}>
                {selectedTags.includes(tag) && (
                  <Ionicons name="checkmark" size={14} color="white" style={styles.tagIcon} />
                )}
                <Text 
                  style={[
                    styles.tagText,
                    selectedTags.includes(tag) && styles.tagTextSelected
                  ]}
                >
                  {tag}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.button}
          onPress={handleFinish}
          accessibilityRole="button"
          accessibilityLabel={selectedTags.length > 0 ? 'Continue with selected topics' : 'Skip topic selection for now'}
        >
          <Text style={styles.buttonText}>
            {selectedTags.length > 0 ? 'Continue' : 'Skip for now'}
          </Text>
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
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 32,
    lineHeight: 22,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5', // neutral-light color
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
    // Shadow to provide visual depth without relying on hover states
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tagSelected: {
    backgroundColor: '#A99ED1', // primary color
    borderColor: '#A99ED1',
  },
  tagContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagIcon: {
    marginRight: 4,
  },
  tagText: {
    fontSize: 14,
    color: '#3D3D3D', // neutral-dark color
  },
  tagTextSelected: {
    color: 'white',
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
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});