import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApp } from "@/contexts/AppContext";
import { useLocation } from "wouter";

export default function Breathe() {
  const { setActiveTab } = useApp();
  const [, navigate] = useLocation();
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [count, setCount] = useState(4);
  const [isActive, setIsActive] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  
  // Set active tab
  setActiveTab('breathe');

  const handleBack = () => {
    navigate('/');
  };
  
  // Breathing cycle logic
  useEffect(() => {
    if (!isActive) return;
    
    let intervalId: NodeJS.Timeout;
    
    // Start the breathing timer
    intervalId = setInterval(() => {
      setCount(prevCount => {
        if (prevCount <= 1) {
          // Move to next phase when countdown reaches 0
          setPhase(prevPhase => {
            switch (prevPhase) {
              case 'inhale':
                return 'hold';
              case 'hold':
                return 'exhale';
              case 'exhale':
                return 'rest';
              case 'rest':
                // Completed one full cycle
                setCycleCount(prevCycleCount => prevCycleCount + 1);
                return 'inhale';
            }
          });
          
          // Set new count based on the next phase
          return getCountForPhase(phase === 'rest' ? 'inhale' : 
                                  phase === 'inhale' ? 'hold' : 
                                  phase === 'hold' ? 'exhale' : 'rest');
        }
        return prevCount - 1;
      });
    }, 1000);
    
    return () => clearInterval(intervalId);
  }, [isActive, phase]);
  
  // Get the count duration for each breathing phase
  const getCountForPhase = (currentPhase: 'inhale' | 'hold' | 'exhale' | 'rest'): number => {
    switch (currentPhase) {
      case 'inhale':
        return 4; // Inhale for 4 seconds
      case 'hold':
        return 7; // Hold for 7 seconds
      case 'exhale':
        return 8; // Exhale for 8 seconds
      case 'rest':
        return 1; // Short rest for 1 second
    }
  };
  
  const toggleExercise = () => {
    if (isActive) {
      // Reset everything when stopping
      setIsActive(false);
      setPhase('inhale');
      setCount(4);
    } else {
      // Start the exercise
      setIsActive(true);
      setCount(4);
      setCycleCount(0);
    }
  };
  
  // Get appropriate text for current phase
  const getPhaseText = (): string => {
    switch (phase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
      case 'rest':
        return 'Rest';
    }
  };
  
  // Circle animation size based on phase
  const getCircleSize = (): string => {
    switch (phase) {
      case 'inhale':
        return 'scale-100 opacity-80';
      case 'hold':
        return 'scale-100 opacity-100';
      case 'exhale':
        return 'scale-75 opacity-60';
      case 'rest':
        return 'scale-75 opacity-80';
    }
  };

  return (
    <div className="px-6 py-6">
      <Button
        variant="ghost"
        onClick={handleBack}
        className="mb-4 flex items-center text-neutral-dark hover:text-primary hover:bg-neutral-light transition-colors"
      >
        <i className="fas fa-arrow-left mr-2"></i> Back
      </Button>

      <div className="text-center mb-6">
        <h1 className="text-2xl font-serif text-primary-dark">Breathe</h1>
        <p className="text-neutral-medium">A guided breathing exercise for relaxation</p>
      </div>
      
      <Card className="p-6 bg-white shadow-sm rounded-lg text-center mb-6">
        <div className="flex flex-col items-center justify-center">
          <div className={`w-60 h-60 rounded-full bg-accent-light/30 flex items-center justify-center transition-all duration-1000 ease-in-out ${getCircleSize()}`}>
            <div className="w-48 h-48 rounded-full bg-accent-light/50 flex items-center justify-center">
              <div className="w-36 h-36 rounded-full bg-accent flex items-center justify-center text-white">
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-light">{count}</span>
                  <span className="text-xl font-light">{getPhaseText()}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <Button 
              className={`px-8 ${isActive ? 'bg-accent-dark' : 'bg-accent'}`}
              onClick={toggleExercise}
            >
              {isActive ? 'Stop' : 'Start'}
            </Button>
          </div>
          
          {isActive && (
            <p className="mt-4 text-neutral-medium">
              Completed cycles: {cycleCount}
            </p>
          )}
        </div>
      </Card>
      
      <Card className="p-6 bg-white shadow-sm rounded-lg">
        <h2 className="text-lg font-medium mb-3">About 4-7-8 Breathing</h2>
        <p className="text-neutral-dark mb-4">
          This exercise uses a 4-7-8 breathing technique developed by Dr. Andrew Weil. It can help reduce anxiety, manage stress, and promote better sleep.
        </p>
        <ul className="list-disc pl-5 text-neutral-dark space-y-2">
          <li>Inhale quietly through your nose for 4 seconds</li>
          <li>Hold your breath for 7 seconds</li>
          <li>Exhale completely through your mouth for 8 seconds</li>
          <li>Repeat the cycle 4-8 times</li>
        </ul>
      </Card>
    </div>
  );
}