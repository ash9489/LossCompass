import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CommunityPost as PostType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface CommunityPostProps {
  post: PostType;
}

export default function CommunityPost({ post }: CommunityPostProps) {
  const { likeCommunityPost } = useApp();
  
  const handleLike = () => {
    likeCommunityPost(post.id);
  };
  
  const formatDate = (date: Date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch (error) {
      return "recently";
    }
  };
  
  // Get a consistent avatar letter from the post id
  const avatarLetter = String.fromCharCode(65 + (post.id % 26));
  
  // Choose a background color based on the post id
  const avatarColors = [
    "bg-primary-light",
    "bg-secondary-light",
    "bg-accent-light"
  ];
  const avatarColor = avatarColors[post.id % avatarColors.length];

  return (
    <Card className="bg-white rounded-xl shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center mb-3">
          <div className={`${avatarColor} rounded-full w-8 h-8 flex items-center justify-center`}>
            <span className="text-xs text-white">{avatarLetter}</span>
          </div>
          <div className="ml-2">
            <p className="text-xs text-neutral-dark">Anonymous</p>
            <p className="text-xs text-neutral-medium">{formatDate(post.createdAt)}</p>
          </div>
        </div>
        
        <p className="text-sm text-neutral-dark mb-3">{post.content}</p>
        
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {post.tags.map((tag, index) => (
              <span 
                key={index} 
                className="bg-neutral-light text-xs px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-3">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-neutral-medium h-auto p-0"
              onClick={handleLike}
            >
              <i className="fas fa-heart mr-1 text-accent"></i> {post.likes}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-neutral-medium h-auto p-0"
            >
              <i className="fas fa-comment mr-1"></i> {post.comments}
            </Button>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-xs text-primary-dark h-auto p-0"
          >
            Comment
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
