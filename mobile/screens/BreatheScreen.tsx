import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';

type RootStackParamList = {
  Main: undefined;
  AITherapist: undefined;
  Breathe: undefined;
};

type BreatheScreenNavigationProp = StackNavigationProp<RootStackParamList>;

export default function BreatheScreen() {
  const navigation = useNavigation<BreatheScreenNavigationProp>();
  const [breatheState, setBreatheState] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [isExerciseActive, setIsExerciseActive] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(0);
  
  // Animation values
  const circleSize = new Animated.Value(100);
  const circleOpacity = new Animated.Value(0.4);
  
  // Start/stop the breathing exercise
  const toggleExercise = () => {
    if (isExerciseActive) {
      setIsExerciseActive(false);
      setBreatheState('inhale');
      setSecondsLeft(4);
      setCompletedCycles(0);
      // Reset animations
      circleSize.setValue(100);
      circleOpacity.setValue(0.4);
    } else {
      setIsExerciseActive(true);
      startBreathingAnimation();
    }
  };
  
  const startBreathingAnimation = () => {
    // Inhale animation (expand circle)
    Animated.parallel([
      Animated.timing(circleSize, {
        toValue: 220,
        duration: 4000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false
      }),
      Animated.timing(circleOpacity, {
        toValue: 0.8,
        duration: 4000,
        useNativeDriver: false
      })
    ]).start();
  };
  
  const holdBreathAnimation = () => {
    // Hold animation (slight pulsing)
    Animated.sequence([
      Animated.timing(circleOpacity, {
        toValue: 0.9,
        duration: 2000,
        useNativeDriver: false
      }),
      Animated.timing(circleOpacity, {
        toValue: 0.8,
        duration: 2000,
        useNativeDriver: false
      })
    ]).start();
  };
  
  const exhaleBreathAnimation = () => {
    // Exhale animation (shrink circle)
    Animated.parallel([
      Animated.timing(circleSize, {
        toValue: 100,
        duration: 6000,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false
      }),
      Animated.timing(circleOpacity, {
        toValue: 0.4,
        duration: 6000,
        useNativeDriver: false
      })
    ]).start();
  };
  
  // Timer effect to manage the breathing cycle
  useEffect(() => {
    if (!isExerciseActive) return;
    
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          // Time to change breathing state
          if (breatheState === 'inhale') {
            // Move to hold
            setBreatheState('hold');
            holdBreathAnimation();
            return 4; // Hold for 4 seconds
          } else if (breatheState === 'hold') {
            // Move to exhale
            setBreatheState('exhale');
            exhaleBreathAnimation();
            return 6; // Exhale for 6 seconds
          } else {
            // Move back to inhale
            setBreatheState('inhale');
            startBreathingAnimation();
            // Increment completed cycles
            setCompletedCycles(prev => prev + 1);
            return 4; // Inhale for 4 seconds
          }
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isExerciseActive, breatheState]);
  
  // Get instruction text based on current breathing state
  const getInstructionText = () => {
    switch (breatheState) {
      case 'inhale': return 'Inhale slowly';
      case 'hold': return 'Hold your breath';
      case 'exhale': return 'Exhale slowly';
    }
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#5B4B8A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Breathing Exercise</Text>
        <View style={{width: 24}} />
      </View>
      
      <View style={styles.instructionContainer}>
        <Text style={styles.title}>4-4-6 Breathing Technique</Text>
        <Text style={styles.description}>
          This calming breathing technique can help reduce anxiety and stress. Breathe in for 4 seconds, hold for 4 seconds, and exhale for 6 seconds.
        </Text>
      </View>
      
      <View style={styles.exerciseContainer}>
        <Animated.View 
          style={[
            styles.breatheCircle,
            { 
              width: circleSize, 
              height: circleSize,
              opacity: circleOpacity,
              borderRadius: Animated.divide(circleSize, 2)
            }
          ]}
        />
        
        <View style={styles.instructionOverlay}>
          <Text style={styles.instructionText}>{isExerciseActive ? getInstructionText() : 'Press start'}</Text>
          {isExerciseActive && <Text style={styles.countText}>{secondsLeft}</Text>}
        </View>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{completedCycles}</Text>
          <Text style={styles.statLabel}>Cycles</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={[styles.controlButton, isExerciseActive ? styles.stopButton : styles.startButton]} 
        onPress={toggleExercise}
      >
        <Text style={styles.controlButtonText}>
          {isExerciseActive ? 'Stop' : 'Start Breathing'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F4', // neutral-cream
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333333',
  },
  instructionContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5B4B8A', // primary-dark
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#5C5C5C', // neutral-medium
    lineHeight: 24,
  },
  exerciseContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breatheCircle: {
    backgroundColor: '#A99ED1', // primary color
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#5B4B8A', // primary-dark
    marginBottom: 8,
  },
  countText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#5B4B8A', // primary-dark
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
  },
  statBox: {
    alignItems: 'center',
    marginHorizontal: 15,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#5B4B8A', // primary-dark
  },
  statLabel: {
    fontSize: 14,
    color: '#5C5C5C', // neutral-medium
  },
  controlButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 40,
    marginHorizontal: 20,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#A99ED1', // primary
  },
  stopButton: {
    backgroundColor: '#E5E5E5', // neutral-light
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});