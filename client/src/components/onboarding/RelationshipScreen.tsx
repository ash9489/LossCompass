import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Relationship } from "@shared/schema";

export default function RelationshipScreen() {
  const { 
    previousOnboardingScreen, 
    nextOnboardingScreen, 
    selectedRelationship,
    setSelectedRelationship
  } = useApp();
  
  const handleRelationshipSelect = (relationship: Relationship) => {
    setSelectedRelationship(relationship);
    nextOnboardingScreen();
  };

  return (
    <div className="absolute inset-0 bg-neutral-cream flex flex-col p-6 z-40">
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
      
      <div className="flex-1 flex flex-col justify-center space-y-6 py-8">
        <h2 className="font-serif text-2xl text-primary-dark">Who are you grieving for?</h2>
        <p className="text-neutral-dark">This helps us better support your specific journey. All information is private.</p>
        
        <div className="space-y-3 mt-4">
          <Button
            variant="outline"
            onClick={() => handleRelationshipSelect('mother')}
            className="w-full bg-white border border-neutral-light rounded-xl py-6 px-4 text-left font-medium text-neutral-dark h-auto justify-start shadow-sm focus:outline-none focus:ring-2 focus:ring-primary active:bg-primary-light active:text-white"
          >
            I experienced the loss as a mother
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleRelationshipSelect('father')}
            className="w-full bg-white border border-neutral-light rounded-xl py-6 px-4 text-left font-medium text-neutral-dark h-auto justify-start shadow-sm focus:outline-none focus:ring-2 focus:ring-primary active:bg-primary-light active:text-white"
          >
            I experienced the loss as a father
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleRelationshipSelect('other')}
            className="w-full bg-white border border-neutral-light rounded-xl py-6 px-4 text-left font-medium text-neutral-dark h-auto justify-start shadow-sm focus:outline-none focus:ring-2 focus:ring-primary active:bg-primary-light active:text-white"
          >
            Other relationship to the loss
          </Button>
        </div>
      </div>
    </div>
  );
}
