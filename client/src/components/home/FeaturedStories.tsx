import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function FeaturedStories() {
  const { featuredStories } = useApp();
  const [, navigate] = useLocation();

  const handleSeeAllClick = () => {
    navigate('/community');
  };

  return (
    <section className="px-6 pb-10">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-serif text-lg">Featured Stories</h2>
        <Button
          variant="ghost"
          className="text-sm text-primary-dark h-auto p-0"
          onClick={handleSeeAllClick}
        >
          See all
        </Button>
      </div>
      
      <div className="space-y-4">
        {featuredStories.map(story => (
          <Card key={story.id} className="bg-white rounded-xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center mb-3">
                <div className="bg-secondary-light rounded-full w-8 h-8 flex items-center justify-center">
                  <span className="text-xs text-white">{story.author.charAt(0)}</span>
                </div>
                <div className="ml-2">
                  <p className="text-xs text-neutral-dark">Anonymous in {story.location}</p>
                  <p className="text-xs text-neutral-medium">Shared {story.timeAgo}</p>
                </div>
              </div>
              
              <p className="text-sm text-neutral-dark line-clamp-3">{story.content}</p>
              
              <div className="flex justify-between items-center mt-3">
                <div className="flex space-x-3">
                  <button className="text-xs text-neutral-medium flex items-center">
                    <i className="fas fa-heart mr-1 text-accent"></i> {story.likes}
                  </button>
                  <button className="text-xs text-neutral-medium flex items-center">
                    <i className="fas fa-comment mr-1"></i> {story.comments}
                  </button>
                </div>
                <Button
                  variant="ghost"
                  className="text-xs text-primary-dark h-auto p-0"
                  onClick={handleSeeAllClick}
                >
                  Read more
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
