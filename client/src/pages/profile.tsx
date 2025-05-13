import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Profile() {
  const { user, userProfile, setActiveTab } = useApp();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Set active tab
  setActiveTab('profile');

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="px-6 py-6">
      <Button
        variant="ghost"
        onClick={handleBack}
        className="mb-4 flex items-center text-neutral-dark hover:text-primary hover:bg-neutral-light transition-colors"
      >
        <i className="fas fa-arrow-left mr-2"></i> Back
      </Button>

      <Card className="p-6 bg-white shadow-sm rounded-lg">
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center text-white mb-4">
            <i className="fas fa-user text-2xl"></i>
          </div>
          <h2 className="text-xl font-medium">Anonymous User</h2>
          <p className="text-neutral-medium text-sm">Joined May 2024</p>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-neutral-medium mb-1">My Tags</h3>
            <div className="flex flex-wrap gap-2">
              {userProfile?.tags && userProfile.tags.length > 0 ? (
                userProfile.tags.map((tag, index) => (
                  <span 
                    key={index} 
                    className="inline-flex bg-primary-light/20 text-primary-dark text-xs rounded-full px-3 py-1"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <p className="text-neutral-medium text-sm">No tags selected yet</p>
              )}
            </div>
          </div>

          <Button
            onClick={() => {
              toast({
                title: "Profile edited",
                description: "Your profile has been updated successfully.",
              });
            }}
            className="w-full"
          >
            Edit Profile
          </Button>
          
          <Button
            variant="outline"
            onClick={() => {
              toast({
                title: "Privacy Settings",
                description: "Privacy settings page is not available in this version.",
              });
            }}
            className="w-full"
          >
            Privacy Settings
          </Button>
          
          <Button
            variant="outline"
            onClick={() => {
              toast({
                title: "About the App",
                description: "Loss is a compassionate companion through pregnancy loss.",
              });
            }}
            className="w-full"
          >
            About the App
          </Button>
        </div>
      </Card>
    </div>
  );
}