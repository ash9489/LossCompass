import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";

export default function TaggingScreen() {
  const { 
    previousOnboardingScreen, 
    finishOnboarding,
    selectedTags,
    toggleTag
  } = useApp();
  
  const tags = [
    { id: 'miscarriage', name: 'Miscarriage' },
    { id: 'stillbirth', name: 'Stillbirth' },
    { id: 'ivf-loss', name: 'IVF Loss' },
    { id: 'first-trimester', name: 'First Trimester' },
    { id: 'second-trimester', name: 'Second Trimester' },
    { id: 'third-trimester', name: 'Third Trimester' },
    { id: 'recurrent-loss', name: 'Recurrent Loss' },
    { id: 'recent-less-than-week', name: 'Recent (< 1 week)' }
  ];

  return (
    <div className="absolute inset-0 bg-neutral-cream flex flex-col p-6 z-20">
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
        <h2 className="font-serif text-2xl text-primary-dark">Optional: Help us personalize your experience</h2>
        <p className="text-neutral-dark text-sm">Selecting relevant tags helps us provide more specific support. This is completely optional.</p>
        
        <div className="flex flex-wrap gap-2 mt-4">
          {tags.map(tag => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={`px-4 py-2 rounded-full border transition-colors ${
                selectedTags.includes(tag.id)
                  ? 'bg-primary-light text-white border-primary-light'
                  : 'bg-white text-neutral-dark border-neutral-light hover:bg-primary-light hover:text-white hover:border-primary-light'
              }`}
            >
              {tag.name}
            </button>
          ))}
        </div>
      </div>
      
      <div className="pb-6">
        <Button
          variant="default"
          className="w-full bg-primary rounded-xl py-4 text-white font-medium shadow-md"
          onClick={finishOnboarding}
        >
          Continue to Loss
        </Button>
        <Button
          variant="ghost"
          className="w-full text-center py-3 text-neutral-dark text-sm"
          onClick={finishOnboarding}
        >
          Skip for now
        </Button>
      </div>
    </div>
  );
}
