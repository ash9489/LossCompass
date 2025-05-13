import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function TalkNowButton() {
  const { setActiveTab } = useApp();
  const [, navigate] = useLocation();

  const handleClick = () => {
    setActiveTab('aiTherapist');
    navigate('/ai-therapist');
  };

  return (
    <section className="px-6 pt-4 pb-6">
      <Button
        onClick={handleClick}
        className="w-full bg-primary rounded-2xl py-5 px-6 text-white shadow-md flex items-center justify-between transition duration-200 hover:bg-primary-dark h-auto"
      >
        <div className="flex-1">
          <h2 className="font-serif text-xl mb-1 font-normal text-left">Talk Now</h2>
          <p className="text-white text-opacity-90 text-sm text-left">Available 24/7 for support</p>
        </div>
        <div className="bg-white bg-opacity-20 rounded-full w-10 h-10 flex items-center justify-center ml-4">
          <i className="fas fa-comment"></i>
        </div>
      </Button>
    </section>
  );
}
