import TalkNowButton from "@/components/home/TalkNowButton";
import TodaysTools from "@/components/home/TodaysTools";
import FeaturedStories from "@/components/home/FeaturedStories";
import { useEffect } from "react";
import { useApp } from "@/contexts/AppContext";

export default function Home() {
  const { setActiveTab } = useApp();
  
  useEffect(() => {
    setActiveTab('home');
  }, [setActiveTab]);

  return (
    <>
      <TalkNowButton />
      <TodaysTools />
      <FeaturedStories />
    </>
  );
}
