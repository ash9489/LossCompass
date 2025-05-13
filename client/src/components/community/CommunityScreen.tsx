import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import CommunityPost from "@/components/community/CommunityPost";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function CommunityScreen() {
  const { communityPosts, createCommunityPost, filterCommunityPostsByTag } = useApp();
  
  const [newPostContent, setNewPostContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const tags = [
    { id: 'all', name: 'All Posts' },
    { id: 'recent-loss', name: 'Recent Loss' },
    { id: 'miscarriage', name: 'Miscarriage' },
    { id: 'stillbirth', name: 'Stillbirth' },
    { id: 'support', name: 'Support' },
    { id: 'healing', name: 'Healing' },
    { id: 'question', name: 'Question' }
  ];
  
  const handleTagClick = (tagId: string) => {
    if (tagId === 'all') {
      filterCommunityPostsByTag(null);
    } else {
      filterCommunityPostsByTag(tagId);
    }
  };
  
  const handleTagSelection = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };
  
  const handleSubmitPost = () => {
    if (newPostContent.trim() === "") return;
    
    createCommunityPost(newPostContent, selectedTags);
    
    // Reset form
    setNewPostContent("");
    setSelectedTags([]);
    setIsDialogOpen(false);
  };

  // Filter posts by search term if needed
  const filteredPosts = searchTerm 
    ? communityPosts.filter(post => 
        post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (post.tags && post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
      )
    : communityPosts;

  return (
    <>
      <div className="px-4 py-3 bg-white border-b border-neutral-light">
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-3 text-neutral-medium text-sm"></i>
          <Input
            type="text"
            placeholder="Search community posts..."
            className="w-full bg-neutral-cream rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
          <ButtonGroup>
            {tags.map(tag => (
              <ButtonGroupItem 
                key={tag.id}
                onClick={() => handleTagClick(tag.id)}
                active={tag.id === 'all' && !searchTerm}
              >
                {tag.name}
              </ButtonGroupItem>
            ))}
          </ButtonGroup>
        </div>
      </div>
      
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-neutral-cream/50 rounded-lg p-4 mb-2 flex items-center">
          <i className="fas fa-info-circle text-primary-dark mr-3 text-lg"></i>
          <p className="text-sm text-neutral-dark">To share your story with the community, tap the + button in the bottom right.</p>
        </div>
        
        {filteredPosts.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-neutral-dark">No posts found.</p>
            <p className="text-sm text-neutral-medium mt-2">
              Be the first to share your experience with the community.
            </p>
            <Button 
              onClick={() => setIsDialogOpen(true)}
              className="mt-4 bg-primary"
            >
              Share Your Story
            </Button>
          </Card>
        ) : (
          filteredPosts.map(post => (
            <CommunityPost key={post.id} post={post} />
          ))
        )}
      </main>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            className="fixed bottom-24 right-6 bg-primary rounded-full w-16 h-16 shadow-lg flex items-center justify-center z-10"
            size="icon"
          >
            <i className="fas fa-plus text-white text-xl"></i>
            <span className="sr-only">Share a post</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Share your experience</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <Textarea
              placeholder="What would you like to share with the community?"
              className="min-h-32"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />
            
            <div className="mt-4">
              <p className="text-sm font-medium mb-2">Add tags (optional)</p>
              <div className="flex flex-wrap gap-2">
                {tags.filter(tag => tag.id !== 'all').map(tag => (
                  <button
                    key={tag.id}
                    className={`px-3 py-1 rounded-full text-xs ${
                      selectedTags.includes(tag.id)
                        ? 'bg-primary text-white'
                        : 'bg-white border border-neutral-light'
                    }`}
                    onClick={() => handleTagSelection(tag.id)}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-primary"
              disabled={newPostContent.trim() === ""}
              onClick={handleSubmitPost}
            >
              Share Anonymously
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
