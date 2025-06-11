import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const wellnessTools = [
  {
    id: 'breathing',
    title: '4-7-8 Breathing',
    description: 'Calming breath technique for anxiety',
    icon: 'cloud-outline',
    color: '#A8C090',
    instructions: 'Breathe in for 4 counts, hold for 7, exhale for 8. Repeat 4 times.',
    steps: [
      'Place the tip of your tongue against your upper teeth',
      'Exhale completely through your mouth',
      'Close your mouth and inhale through nose for 4 counts',
      'Hold your breath for 7 counts',
      'Exhale through mouth for 8 counts',
      'Repeat cycle 3 more times'
    ]
  },
  {
    id: 'grounding',
    title: '5-4-3-2-1 Grounding',
    description: 'Present moment awareness technique',
    icon: 'leaf-outline',
    color: '#8B7355',
    instructions: 'Use your senses to ground yourself in the present moment.',
    steps: [
      'Name 5 things you can see around you',
      'Name 4 things you can touch',
      'Name 3 things you can hear',
      'Name 2 things you can smell',
      'Name 1 thing you can taste'
    ]
  },
  {
    id: 'progressive',
    title: 'Progressive Muscle Relaxation',
    description: 'Release physical tension step by step',
    icon: 'body-outline',
    color: '#B8A082',
    instructions: 'Tense and release muscle groups to reduce physical stress.',
    steps: [
      'Start with your toes - tense for 5 seconds, then release',
      'Move to your calves - tense and release',
      'Continue with thighs, abdomen, hands, arms',
      'Tense shoulders up to ears, then release',
      'Scrunch face muscles, then relax',
      'Take deep breaths and notice the relaxation'
    ]
  },
  {
    id: 'mindful',
    title: 'Mindful Observation',
    description: 'Focus attention on a single object',
    icon: 'eye-outline',
    color: '#9BB3A0',
    instructions: 'Choose an object and observe it mindfully for 2-3 minutes.',
    steps: [
      'Select a natural object (flower, stone, etc.)',
      'Hold it in your hands if possible',
      'Notice its texture, weight, temperature',
      'Observe colors, patterns, shapes',
      'Focus only on this object when mind wanders',
      'End by appreciating its unique qualities'
    ]
  },
  {
    id: 'gentle',
    title: 'Gentle Movement',
    description: 'Slow, mindful body movements',
    icon: 'walk-outline',
    color: '#A67B5B',
    instructions: 'Simple movements to reconnect with your body.',
    steps: [
      'Stand with feet hip-width apart',
      'Slowly roll shoulders backward 5 times',
      'Gently turn head left and right',
      'Reach arms overhead and stretch up',
      'Bend forward gently, let arms hang',
      'Take 3 deep breaths in each position'
    ]
  },
  {
    id: 'compassion',
    title: 'Self-Compassion Practice',
    description: 'Loving kindness toward yourself',
    icon: 'heart-outline',
    color: '#C4A484',
    instructions: 'Practice speaking to yourself with kindness.',
    steps: [
      'Place hand on heart and feel it beating',
      'Acknowledge: "This is a moment of suffering"',
      'Remind yourself: "Suffering is part of life"',
      'Offer yourself: "May I be kind to myself"',
      'Say: "May I give myself the compassion I need"',
      'Rest in this feeling of self-kindness'
    ]
  }
];

export default function WellnessScreen({ navigation }) {
  const [selectedTool, setSelectedTool] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const openTool = (tool) => {
    setSelectedTool(tool);
    setCurrentStep(0);
    setIsActive(false);
  };

  const closeTool = () => {
    setSelectedTool(null);
    setCurrentStep(0);
    setIsActive(false);
  };

  const nextStep = () => {
    if (currentStep < selectedTool.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const startPractice = () => {
    setIsActive(true);
    setCurrentStep(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#6B4E3D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wellness Tools</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Wellness Tools Grid */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Mindfulness & Coping Tools</Text>
        <Text style={styles.sectionDescription}>
          These gentle practices can help you find moments of calm and connection with yourself.
        </Text>

        <View style={styles.toolsGrid}>
          {wellnessTools.map((tool) => (
            <TouchableOpacity
              key={tool.id}
              style={[styles.toolCard, { backgroundColor: tool.color }]}
              onPress={() => openTool(tool)}
            >
              <Ionicons name={tool.icon} size={32} color="white" />
              <Text style={styles.toolTitle}>{tool.title}</Text>
              <Text style={styles.toolDescription}>{tool.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipSection}>
          <Text style={styles.tipTitle}>💡 Gentle Reminder</Text>
          <Text style={styles.tipText}>
            There's no right or wrong way to practice these tools. Some days they might feel 
            helpful, other days they might not. That's completely normal. Be gentle with yourself 
            and use what feels right for you in each moment.
          </Text>
        </View>
      </ScrollView>

      {/* Tool Modal */}
      <Modal
        visible={selectedTool !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          {selectedTool && (
            <>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={closeTool}>
                  <Ionicons name="close" size={24} color="#6B4E3D" />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>{selectedTool.title}</Text>
                <View style={{ width: 24 }} />
              </View>

              {/* Content */}
              <ScrollView style={styles.modalContent}>
                <View style={[styles.modalIcon, { backgroundColor: selectedTool.color }]}>
                  <Ionicons name={selectedTool.icon} size={48} color="white" />
                </View>

                <Text style={styles.modalDescription}>{selectedTool.description}</Text>
                <Text style={styles.modalInstructions}>{selectedTool.instructions}</Text>

                {/* Steps */}
                <View style={styles.stepsContainer}>
                  <Text style={styles.stepsTitle}>Steps:</Text>
                  {selectedTool.steps.map((step, index) => (
                    <View 
                      key={index} 
                      style={[
                        styles.stepItem,
                        isActive && index === currentStep && styles.activeStep
                      ]}
                    >
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.stepText}>{step}</Text>
                    </View>
                  ))}
                </View>

                {/* Practice Controls */}
                {isActive ? (
                  <View style={styles.practiceControls}>
                    <Text style={styles.currentStepText}>
                      Step {currentStep + 1} of {selectedTool.steps.length}
                    </Text>
                    
                    <View style={styles.practiceButtons}>
                      <TouchableOpacity
                        style={[styles.practiceButton, currentStep === 0 && styles.disabledButton]}
                        onPress={prevStep}
                        disabled={currentStep === 0}
                      >
                        <Text style={styles.practiceButtonText}>Previous</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        style={[styles.practiceButton, styles.primaryButton]}
                        onPress={currentStep === selectedTool.steps.length - 1 ? () => setIsActive(false) : nextStep}
                      >
                        <Text style={[styles.practiceButtonText, styles.primaryButtonText]}>
                          {currentStep === selectedTool.steps.length - 1 ? 'Complete' : 'Next'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[styles.startButton, { backgroundColor: selectedTool.color }]}
                    onPress={startPractice}
                  >
                    <Text style={styles.startButtonText}>Start Practice</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6B4E3D',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 16,
    color: '#8B5A3C',
    lineHeight: 24,
    marginBottom: 24,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  toolCard: {
    width: '48%',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  toolDescription: {
    fontSize: 12,
    color: 'white',
    textAlign: 'center',
    opacity: 0.9,
  },
  tipSection: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalDescription: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalInstructions: {
    fontSize: 16,
    color: '#8B5A3C',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  stepsContainer: {
    marginBottom: 32,
  },
  stepsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activeStep: {
    backgroundColor: '#F8F5F0',
    borderWidth: 2,
    borderColor: '#A8C090',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#8B5A3C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  startButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  practiceControls: {
    marginBottom: 20,
  },
  currentStepText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    textAlign: 'center',
    marginBottom: 20,
  },
  practiceButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  practiceButton: {
    flex: 0.45,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  primaryButton: {
    backgroundColor: '#8B5A3C',
  },
  disabledButton: {
    backgroundColor: '#F5F5F5',
    opacity: 0.5,
  },
  practiceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  primaryButtonText: {
    color: 'white',
  },
});