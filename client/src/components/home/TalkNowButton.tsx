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
        className="w-full rounded-2xl py-5 px-6 text-white shadow-lg flex items-center justify-between transition-all duration-300 hover:shadow-xl hover:scale-[1.02] h-auto relative overflow-hidden group"
        style={{
          background: 'linear-gradient(135deg, hsl(270, 35%, 62%) 0%, hsl(270, 35%, 70%) 100%)',
        }}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
        
        <div className="flex-1 relative z-10">
          <h2 className="font-serif text-xl mb-1 font-normal text-left">Talk Now</h2>
          <p className="text-white text-opacity-90 text-sm text-left">Available 24/7 for support</p>
        </div>
        <div className="bg-white bg-opacity-20 rounded-full w-10 h-10 flex items-center justify-center ml-4 backdrop-blur-sm relative z-10">
          <i className="fas fa-comment"></i>
        </div>
      </Button>
    </section>
  );
}
