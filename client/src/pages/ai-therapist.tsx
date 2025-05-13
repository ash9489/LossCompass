import AITherapistScreen from "@/components/ai/AITherapistScreen";
import { useEffect } from "react";
import { useApp } from "@/contexts/AppContext";

export default function AITherapist() {
  const { setActiveTab } = useApp();
  
  useEffect(() => {
    setActiveTab('aiTherapist');
  }, [setActiveTab]);

  return <AITherapistScreen />;
}
