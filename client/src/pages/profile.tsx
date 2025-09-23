import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

const AVAILABLE_TAGS = [
  'miscarriage', 'stillbirth', 'early loss', 'recurrent loss',
  'healing', 'support', 'grief counseling', 'partner support',
  'work balance', 'friends & family', 'medical care', 'self-care'
];

export default function Profile() {
  const { user, setActiveTab } = useApp();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Set active tab
  useEffect(() => {
    setActiveTab('profile');
  }, [setActiveTab]);

  // Fetch user profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: () => fetch(`/api/users/${user?.id}/profile`).then(res => {
      if (res.status === 404) {
        return null; // Profile doesn't exist yet
      }
      return res.json();
    }),
    enabled: !!user?.id
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { tags: string[] }) => {
      if (!profile) {
        // Create profile if it doesn't exist
        return apiRequest('POST', `/api/users/${user?.id}/profile`, { tags: data.tags });
      } else {
        // Update existing profile
        return apiRequest('PATCH', `/api/users/${user?.id}/tags`, { tags: data.tags });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
      setIsEditing(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    if (profile) {
      setSelectedTags(profile.tags || []);
    }
  }, [profile]);

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({ tags: selectedTags });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleBack = () => {
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="px-6 py-6">
        <Card className="p-6">
          <div className="animate-pulse">
            <div className="h-20 w-20 bg-gray-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-24 mx-auto"></div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 max-w-2xl mx-auto">
      <Button
        variant="ghost"
        onClick={handleBack}
        className="mb-4 flex items-center text-neutral-dark hover:text-primary hover:bg-neutral-light transition-colors"
        data-testid="button-back"
      >
        <i className="fas fa-arrow-left mr-2"></i> Back
      </Button>

      <Card className="card-animate">
        <CardHeader className="text-center">
          <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center text-white mb-4 mx-auto">
            <i className="fas fa-user text-2xl"></i>
          </div>
          <CardTitle className="text-xl font-medium">
            {user?.username || 'Anonymous User'}
          </CardTitle>
          <p className="text-neutral-medium text-sm">
            {user?.relationship ? `${user.relationship}` : 'User'} • Joined {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Profile Information */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Profile Information</h3>
              {!isEditing && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsEditing(true)}
                  data-testid="button-edit-profile"
                >
                  <i className="fas fa-edit mr-2"></i> Edit
                </Button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="relationship">Relationship</Label>
                  <div className="mt-1 p-2 bg-gray-50 rounded text-sm capitalize">
                    {user?.relationship || 'Not specified'}
                  </div>
                  <p className="text-xs text-neutral-medium mt-1">
                    Contact support to change your relationship status
                  </p>
                </div>

                <div>
                  <Label htmlFor="tags">Support Interests</Label>
                  <p className="text-sm text-neutral-medium mb-3">
                    Choose topics that resonate with your experience to receive personalized content
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {AVAILABLE_TAGS.map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`p-2 text-sm rounded-lg border transition-all capitalize ${
                          selectedTags.includes(tag)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-white hover:bg-gray-50 border-gray-200'
                        }`}
                        data-testid={`tag-${tag.replace(' ', '-')}`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={handleSaveProfile}
                    disabled={updateProfileMutation.isPending}
                    className="flex-1"
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditing(false);
                      setSelectedTags(profile?.tags || []);
                    }}
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-cancel-edit"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-neutral-medium">Relationship</Label>
                  <p className="text-sm capitalize">{user?.relationship || 'Not specified'}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-neutral-medium">Support Interests</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedTags.length > 0 ? (
                      selectedTags.map((tag, index) => (
                        <span 
                          key={index} 
                          className="inline-flex bg-primary-light/20 text-primary-dark text-xs rounded-full px-3 py-1 capitalize"
                          data-testid={`text-tag-${tag.replace(' ', '-')}`}
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <p className="text-neutral-medium text-sm" data-testid="text-no-tags">
                        No interests selected yet. Click "Edit" to add some.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* App Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">App Information</h3>
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => {
                  toast({
                    title: "Privacy Settings",
                    description: "Privacy settings help you control your data and sharing preferences.",
                  });
                }}
                className="w-full justify-start"
                data-testid="button-privacy-settings"
              >
                <i className="fas fa-shield-alt mr-3"></i> Privacy & Data
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  toast({
                    title: "About Loss",
                    description: "Loss is a compassionate companion designed to support you through pregnancy loss with AI guidance, community support, and wellness tools.",
                  });
                }}
                className="w-full justify-start"
                data-testid="button-about-app"
              >
                <i className="fas fa-info-circle mr-3"></i> About the App
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}