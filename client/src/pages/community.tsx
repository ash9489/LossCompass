import CommunityScreen from "@/components/community/CommunityScreen";
import { useEffect } from "react";
import { useApp } from "@/contexts/AppContext";

export default function Community() {
  const { setActiveTab } = useApp();
  
  useEffect(() => {
    setActiveTab('community');
  }, [setActiveTab]);

  return <CommunityScreen />;
}
