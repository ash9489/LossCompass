import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function BreatheScreen({ navigation }) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('inhale'); // 'inhale', 'hold', 'exhale'
  const [cycleCount, setCycleCount] = useState(0);
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const opacityAnimation = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (isActive) {
      startBreathingCycle();
    } else {
      stopBreathingCycle();
    }
  }, [isActive]);

  const startBreathingCycle = () => {
    const cycle = () => {
      // Inhale phase
      setPhase('inhale');
      Animated.parallel([
        Animated.timing(scaleAnimation, {
          toValue: 1.3,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnimation, {
          toValue: 0.8,
          duration: 4000,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Hold phase
        setPhase('hold');
        setTimeout(() => {
          // Exhale phase
          setPhase('exhale');
          Animated.parallel([
            Animated.timing(scaleAnimation, {
              toValue: 1,
              duration: 6000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnimation, {
              toValue: 0.3,
              duration: 6000,
              useNativeDriver: true,
            }),
          ]).start(() => {
            if (isActive) {
              setCycleCount(prev => prev + 1);
              setTimeout(cycle, 1000);
            }
          });
        }, 2000);
      });
    };
    
    cycle();
  };

  const stopBreathingCycle = () => {
    scaleAnimation.stopAnimation();
    opacityAnimation.stopAnimation();
    Animated.parallel([
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnimation, {
        toValue: 0.3,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const toggleBreathing = () => {
    if (isActive) {
      setIsActive(false);
      setPhase('inhale');
    } else {
      setIsActive(true);
      setCycleCount(0);
    }
  };

  const resetSession = () => {
    setIsActive(false);
    setCycleCount(0);
    setPhase('inhale');
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale':
        return 'Breathe in';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe out';
      default:
        return 'Breathe in';
    }
  };

  const getPhaseInstruction = () => {
    switch (phase) {
      case 'inhale':
        return 'Slowly breathe in through your nose';
      case 'hold':
        return 'Hold your breath gently';
      case 'exhale':
        return 'Slowly breathe out through your mouth';
      default:
        return 'Slowly breathe in through your nose';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#6B4E3D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Breathe</Text>
        <TouchableOpacity onPress={resetSession}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Breathing Circle */}
      <View style={styles.breathingContainer}>
        <Animated.View
          style={[
            styles.breathingCircle,
            {
              transform: [{ scale: scaleAnimation }],
              opacity: opacityAnimation,
            },
          ]}
        />
        
        <View style={styles.breathingContent}>
          <Text style={styles.phaseText}>{getPhaseText()}</Text>
          <Text style={styles.instructionText}>{getPhaseInstruction()}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{cycleCount}</Text>
          <Text style={styles.statLabel}>Cycles completed</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.controlButton, isActive && styles.controlButtonActive]}
          onPress={toggleBreathing}
        >
          <Ionicons 
            name={isActive ? "pause" : "play"} 
            size={32} 
            color="white" 
          />
        </TouchableOpacity>
      </View>

      {/* Instructions */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>How it works</Text>
        <Text style={styles.instructionsText}>
          This breathing exercise follows the 4-2-6 pattern: breathe in for 4 seconds, 
          hold for 2 seconds, and breathe out for 6 seconds. This pattern helps activate 
          your body's relaxation response.
        </Text>
      </View>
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
  resetText: {
    fontSize: 16,
    color: '#8B5A3C',
  },
  breathingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#A8C090',
    position: 'absolute',
  },
  breathingContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  phaseText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6B4E3D',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 16,
    color: '#8B5A3C',
    textAlign: 'center',
    lineHeight: 22,
  },
  statsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6B4E3D',
  },
  statLabel: {
    fontSize: 14,
    color: '#8B5A3C',
    marginTop: 4,
  },
  controlsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  controlButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#8B5A3C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  controlButtonActive: {
    backgroundColor: '#6B4E3D',
  },
  instructionsContainer: {
    padding: 20,
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});