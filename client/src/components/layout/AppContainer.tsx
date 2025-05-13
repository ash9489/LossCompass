import { useApp } from "@/contexts/AppContext";
import OnboardingScreen from "@/components/onboarding/OnboardingScreen";
import RelationshipScreen from "@/components/onboarding/RelationshipScreen";
import ConsentScreen from "@/components/onboarding/ConsentScreen";
import TaggingScreen from "@/components/onboarding/TaggingScreen";
import AITherapistScreen from "@/components/ai/AITherapistScreen";
import BottomNavigation from "@/components/layout/BottomNavigation";
import Header from "@/components/layout/Header";
import { ReactNode } from "react";

interface AppContainerProps {
  children: ReactNode;
}

export default function AppContainer({ children }: AppContainerProps) {
  const { 
    isOnboarding, 
    currentOnboardingScreen,
    activeTab,
  } = useApp();

  // Show onboarding if needed
  if (isOnboarding) {
    return (
      <div className="max-w-md mx-auto bg-neutral-cream h-screen overflow-hidden flex flex-col relative">
        {currentOnboardingScreen === 1 && <OnboardingScreen />}
        {currentOnboardingScreen === 2 && <RelationshipScreen />}
        {currentOnboardingScreen === 3 && <ConsentScreen />}
        {currentOnboardingScreen === 4 && <TaggingScreen />}
      </div>
    );
  }

  // Special case for AI Therapist which is full screen
  if (activeTab === 'aiTherapist') {
    return <AITherapistScreen />;
  }

  // Regular app layout with header, content, and bottom navigation
  return (
    <div className="max-w-md mx-auto bg-neutral-cream h-screen overflow-hidden flex flex-col relative">
      <Header />
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}
