import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function OnboardingScreen({ navigation }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRelationship, setSelectedRelationship] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);

  const steps = [
    'welcome',
    'explanation', 
    'relationship',
    'consent',
    'tagging'
  ];

  const availableTags = [
    'First pregnancy loss',
    'Multiple losses',
    'Stillbirth',
    'Early miscarriage',
    'Late miscarriage',
    'Trying to conceive',
    'Partner support',
    'Family dynamics',
    'Work challenges',
    'Grief counseling',
    'Medical questions',
    'Hope and healing'
  ];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Finish onboarding
      navigation.replace('Main');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const selectRelationship = (relationship) => {
    setSelectedRelationship(relationship);
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const renderWelcome = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Welcome to Loss</Text>
      <Text style={styles.stepSubtitle}>
        A compassionate space for those experiencing pregnancy loss
      </Text>
      <View style={styles.iconContainer}>
        <Ionicons name="heart" size={80} color="#A8C090" />
      </View>
      <Text style={styles.description}>
        We understand this is a difficult time. This app provides support, 
        community, and healing resources designed specifically for your journey.
      </Text>
    </View>
  );

  const renderExplanation = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>How Loss works</Text>
      <View style={styles.featuresList}>
        <View style={styles.feature}>
          <Ionicons name="chatbubbles" size={24} color="#8B5A3C" />
          <Text style={styles.featureText}>
            AI-powered emotional support available 24/7
          </Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="people" size={24} color="#8B5A3C" />
          <Text style={styles.featureText}>
            Anonymous community with authentic shared experiences
          </Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="book" size={24} color="#8B5A3C" />
          <Text style={styles.featureText}>
            Private journaling for processing your feelings
          </Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="leaf" size={24} color="#8B5A3C" />
          <Text style={styles.featureText}>
            Guided breathing exercises for moments of anxiety
          </Text>
        </View>
      </View>
    </View>
  );

  const renderRelationship = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Your experience</Text>
      <Text style={styles.stepSubtitle}>
        How did you experience this loss?
      </Text>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={[
            styles.relationshipButton,
            selectedRelationship === 'mother' && styles.selectedButton
          ]}
          onPress={() => selectRelationship('mother')}
        >
          <Text style={[
            styles.buttonText,
            selectedRelationship === 'mother' && styles.selectedButtonText
          ]}>
            I experienced the loss as a mother
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.relationshipButton,
            selectedRelationship === 'father' && styles.selectedButton
          ]}
          onPress={() => selectRelationship('father')}
        >
          <Text style={[
            styles.buttonText,
            selectedRelationship === 'father' && styles.selectedButtonText
          ]}>
            I experienced the loss as a father
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.relationshipButton,
            selectedRelationship === 'other' && styles.selectedButton
          ]}
          onPress={() => selectRelationship('other')}
        >
          <Text style={[
            styles.buttonText,
            selectedRelationship === 'other' && styles.selectedButtonText
          ]}>
            Other relationship to the loss
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderConsent = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Privacy & Support</Text>
      <Text style={styles.description}>
        Your privacy is important to us. All conversations with our AI therapist 
        and journal entries are completely private. Community posts are anonymous 
        and you control what you share.
      </Text>
      <Text style={styles.description}>
        While our AI provides supportive conversations, it's not a replacement 
        for professional therapy. If you're having thoughts of self-harm, 
        please reach out to a crisis helpline or mental health professional.
      </Text>
    </View>
  );

  const renderTagging = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personalize your experience</Text>
      <Text style={styles.stepSubtitle}>
        Select topics that are relevant to you (optional)
      </Text>
      <ScrollView style={styles.tagsContainer}>
        <View style={styles.tagsGrid}>
          {availableTags.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tagButton,
                selectedTags.includes(tag) && styles.selectedTag
              ]}
              onPress={() => toggleTag(tag)}
            >
              <Text style={[
                styles.tagText,
                selectedTags.includes(tag) && styles.selectedTagText
              ]}>
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderCurrentStep = () => {
    switch (steps[currentStep]) {
      case 'welcome':
        return renderWelcome();
      case 'explanation':
        return renderExplanation();
      case 'relationship':
        return renderRelationship();
      case 'consent':
        return renderConsent();
      case 'tagging':
        return renderTagging();
      default:
        return renderWelcome();
    }
  };

  const canProceed = () => {
    if (steps[currentStep] === 'relationship') {
      return selectedRelationship !== null;
    }
    return true;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress indicator */}
      <View style={styles.progressContainer}>
        {steps.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index <= currentStep && styles.progressDotActive
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {renderCurrentStep()}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        {currentStep > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={prevStep}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
          onPress={nextStep}
          disabled={!canProceed()}
        >
          <Text style={styles.nextButtonText}>
            {currentStep === steps.length - 1 ? 'Get Started' : 'Continue'}
          </Text>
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
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E5E5',
  },
  progressDotActive: {
    backgroundColor: '#8B5A3C',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6B4E3D',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#8B5A3C',
    textAlign: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    marginVertical: 32,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  featuresList: {
    width: '100%',
    gap: 20,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  featureText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  optionsContainer: {
    width: '100%',
    gap: 12,
  },
  relationshipButton: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  selectedButton: {
    backgroundColor: '#E8D5C4',
    borderColor: '#8B5A3C',
  },
  buttonText: {
    fontSize: 16,
    color: '#6B4E3D',
    fontWeight: '500',
    textAlign: 'center',
  },
  selectedButtonText: {
    color: '#6B4E3D',
    fontWeight: '600',
  },
  tagsContainer: {
    maxHeight: 300,
    width: '100%',
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  tagButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  selectedTag: {
    backgroundColor: '#8B5A3C',
    borderColor: '#8B5A3C',
  },
  tagText: {
    fontSize: 14,
    color: '#6B4E3D',
  },
  selectedTagText: {
    color: 'white',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 24,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  backButtonText: {
    fontSize: 16,
    color: '#8B5A3C',
  },
  nextButton: {
    backgroundColor: '#8B5A3C',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  nextButtonDisabled: {
    backgroundColor: '#CCC',
  },
  nextButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});