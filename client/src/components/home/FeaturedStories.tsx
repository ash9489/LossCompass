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
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-serif text-lg font-semibold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">Featured Stories</h2>
        <Button
          variant="ghost"
          className="text-sm h-auto p-2 px-3 rounded-lg transition-all duration-300 hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.4) 100%)',
            color: 'hsl(270, 35%, 49%)',
          }}
          onClick={handleSeeAllClick}
        >
          See all
        </Button>
      </div>
      
      <div className="space-y-4">
        {featuredStories.map(story => (
          <Card key={story.id} className="rounded-xl shadow-lg border border-white/20 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:scale-[1.01] relative overflow-hidden group"
                style={{
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 100%)',
                }}>
            {/* Hover gradient border */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            
            <CardContent className="p-5 relative z-10">
              <div className="flex items-center mb-3">
                <div className="rounded-full w-9 h-9 flex items-center justify-center shadow-sm"
                     style={{
                       background: 'linear-gradient(135deg, hsl(145, 15%, 69%) 0%, hsl(145, 15%, 76%) 100%)',
                     }}>
                  <span className="text-xs text-white font-medium">{story.author.charAt(0)}</span>
                </div>
                <div className="ml-3">
                  <p className="text-xs text-neutral-dark font-medium">Anonymous in {story.location}</p>
                  <p className="text-xs text-neutral-medium">Shared {story.timeAgo}</p>
                </div>
              </div>
              
              <p className="text-sm text-neutral-dark line-clamp-3 leading-relaxed">{story.content}</p>
              
              <div className="flex justify-between items-center mt-4">
                <div className="flex space-x-4">
                  <button className="text-xs text-neutral-medium flex items-center hover:text-accent transition-colors">
                    <i className="fas fa-heart mr-1 text-accent"></i> {story.likes}
                  </button>
                  <button className="text-xs text-neutral-medium flex items-center hover:text-primary transition-colors">
                    <i className="fas fa-comment mr-1"></i> {story.comments}
                  </button>
                </div>
                <Button
                  variant="ghost"
                  className="text-xs h-auto p-1 px-2 rounded-md transition-all duration-300 hover:scale-105"
                  style={{
                    color: 'hsl(270, 35%, 49%)',
                  }}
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
