import ResourcesScreen from "@/components/resources/ResourcesScreen";
import { useEffect } from "react";
import { useApp } from "@/contexts/AppContext";

export default function Resources() {
  const { setActiveTab } = useApp();
  
  useEffect(() => {
    setActiveTab('resources');
  }, [setActiveTab]);

  return <ResourcesScreen />;
}
