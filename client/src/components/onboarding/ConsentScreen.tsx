import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export default function ConsentScreen() {
  const { previousOnboardingScreen, nextOnboardingScreen } = useApp();
  const [isChecked, setIsChecked] = useState(false);

  return (
    <div className="absolute inset-0 bg-neutral-cream flex flex-col p-6 z-30">
      <div className="flex items-start">
        <Button 
          variant="ghost"
          size="icon"
          onClick={previousOnboardingScreen}
          className="text-neutral-dark"
        >
          <i className="fas fa-arrow-left"></i>
        </Button>
      </div>
      
      <div className="flex-1 flex flex-col justify-center space-y-6">
        <h2 className="font-serif text-2xl text-primary-dark">Before we begin</h2>
        
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-medium text-lg mb-2">AI Support</h3>
            <p className="text-sm text-neutral-dark">Loss uses AI to provide compassionate, immediate support. While powerful, it's not a replacement for professional therapy.</p>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-medium text-lg mb-2">Privacy</h3>
            <p className="text-sm text-neutral-dark">Your conversations and journal entries are private. Community sharing is always anonymous and optional.</p>
          </div>
          
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-medium text-lg mb-2">Resources</h3>
            <p className="text-sm text-neutral-dark">We'll provide helpful resources specific to your situation and needs.</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-3 pt-4">
          <Checkbox 
            id="consent" 
            className="h-5 w-5 rounded border-neutral-light text-primary focus:ring-primary mt-0.5"
            checked={isChecked}
            onCheckedChange={(checked) => setIsChecked(checked as boolean)} 
          />
          <label htmlFor="consent" className="text-sm">
            I understand and consent to using Loss and its AI-powered features
          </label>
        </div>
      </div>
      
      <div className="pb-6">
        <Button
          variant="default"
          className={`w-full bg-primary rounded-xl py-4 text-white font-medium shadow-md ${
            !isChecked ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          disabled={!isChecked}
          onClick={nextOnboardingScreen}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
