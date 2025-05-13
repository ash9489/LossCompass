import JournalScreen from "@/components/journal/JournalScreen";
import { useEffect } from "react";
import { useApp } from "@/contexts/AppContext";

export default function Journal() {
  const { setActiveTab } = useApp();
  
  useEffect(() => {
    setActiveTab('journal');
  }, [setActiveTab]);

  return <JournalScreen />;
}
