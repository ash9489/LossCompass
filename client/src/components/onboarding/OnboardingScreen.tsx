import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";

export default function OnboardingScreen() {
  const { nextOnboardingScreen } = useApp();

  return (
    <div className="absolute inset-0 bg-neutral-cream flex flex-col p-6 z-50 page-enter">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
        {/* Abstract illustration */}
        <div className="w-48 h-48 rounded-full overflow-hidden shadow-md float">
          <svg width="100%" height="100%" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="#A99ED1" d="M43.7,-69.1C54.4,-62.3,59.5,-46.3,63.6,-31.9C67.7,-17.5,70.8,-4.6,68.2,7C65.7,18.6,57.5,28.9,47.9,36.5C38.2,44.1,27.1,49,15.3,53.5C3.6,58,-8.9,62.1,-19.9,59.4C-30.9,56.7,-40.5,47.2,-48.8,36.6C-57.1,26,-64.2,14.3,-66.6,1C-69,-12.3,-66.9,-27.1,-59,-38.5C-51.1,-49.9,-37.5,-57.8,-24,-62.8C-10.4,-67.8,3.2,-69.8,16.4,-69.4C29.6,-69.1,42.4,-66.4,52.3,-59.8C62.2,-53.2,70.7,-42.6,43.7,-69.1Z" transform="translate(100 100)" />
          </svg>
        </div>
        
        <h1 className="font-serif text-3xl font-light text-primary-dark mt-8 fade-in">Loss</h1>
        <p className="text-lg text-neutral-dark max-w-xs fade-in-delay">A compassionate companion through pregnancy loss</p>
      </div>
      
      <div className="pb-6 fade-in-delay">
        <Button
          variant="default"
          className="w-full bg-primary rounded-xl py-6 text-white font-medium shadow-md h-auto transition-all duration-300 hover:shadow-xl hover:scale-[1.02]"
          onClick={nextOnboardingScreen}
        >
          Begin
        </Button>
        
        <p className="text-center text-neutral-medium text-sm mt-4 fade-in-delay">
          A safe space to heal, connect, and be heard
        </p>
      </div>
    </div>
  );
}
