import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CommunityPost as PostType } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface CommunityPostProps {
  post: PostType;
}

// Strip common markdown syntax to plain readable text
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')      // **bold**
    .replace(/\*(.+?)\*/g, '$1')           // *italic*
    .replace(/~~(.+?)~~/g, '$1')           // ~~strikethrough~~
    .replace(/`(.+?)`/g, '$1')             // `code`
    .replace(/#{1,6}\s+/g, '')             // # headers
    .replace(/>\s+/g, '')                  // > blockquotes
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')   // [link text](url)
    .replace(/!\[.+?\]\(.+?\)/g, '')       // ![images](url)
    .replace(/^\s*[-*+]\s+/gm, '')         // - bullet points
    .replace(/^\s*\d+\.\s+/gm, '')         // 1. numbered lists
    .replace(/\n{3,}/g, '\n\n')            // collapse excess newlines
    .trim();
}

// Reddit posts have a redditUrl property added by the service layer
function isRedditPost(post: PostType): boolean {
  return !!(post as any).redditUrl;
}

export default function CommunityPost({ post }: CommunityPostProps) {
  const { likeCommunityPost } = useApp();
  const isReddit = isRedditPost(post);

  const handleLike = () => {
    if (!isReddit) {
      likeCommunityPost(post.id);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "recently";
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return "recently";
    }
  };

  const avatarLetter = String.fromCharCode(65 + (post.id % 26));

  const avatarColors = [
    "bg-primary-light",
    "bg-secondary-light",
    "bg-accent-light"
  ];
  const avatarColor = avatarColors[post.id % avatarColors.length];

  const displayContent = stripMarkdown(post.content);

  return (
    <Card className="bg-white rounded-xl shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center mb-3">
          <div className={`${avatarColor} rounded-full w-8 h-8 flex items-center justify-center`}>
            <span className="text-xs text-white">{avatarLetter}</span>
          </div>
          <div className="ml-2">
            <p className="text-xs text-neutral-dark">
              {isReddit ? "Reddit Community" : "Anonymous"}
            </p>
            <p className="text-xs text-neutral-medium">{formatDate(post.createdAt)}</p>
          </div>
        </div>

        <p className="text-sm text-neutral-dark mb-3 whitespace-pre-line">{displayContent}</p>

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
            {!isReddit && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-neutral-medium h-auto p-0"
                onClick={handleLike}
              >
                <i className="fas fa-heart mr-1 text-accent"></i> {post.likes}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-neutral-medium h-auto p-0"
            >
              <i className="fas fa-comment mr-1"></i> {post.comments}
            </Button>
          </div>
          {!isReddit && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-primary-dark h-auto p-0"
            >
              Comment
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
