import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, MessageSquare } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { CommunityPost } from "@shared/schema";

interface ModerationAction {
  postId: number;
  action: 'approve' | 'reject';
  moderatorNote?: string;
}

export default function ModerationPage() {
  const queryClient = useQueryClient();
  const [selectedPost, setSelectedPost] = useState<number | null>(null);
  const [moderatorNote, setModeratorNote] = useState("");

  // Fetch pending posts
  const { data: pendingPosts = [], isLoading } = useQuery<CommunityPost[]>({
    queryKey: ['/api/moderation/pending']
  });

  // Moderation mutation
  const moderationMutation = useMutation({
    mutationFn: async ({ postId, action, moderatorNote }: ModerationAction) => {
      const res = await apiRequest('POST', `/api/moderation/${postId}/moderate`, { action, moderatorNote });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/moderation/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/community'] });
      setSelectedPost(null);
      setModeratorNote("");
    }
  });

  const handleModerate = async (postId: number, action: 'approve' | 'reject') => {
    await moderationMutation.mutateAsync({
      postId,
      action,
      moderatorNote: moderatorNote.trim() || undefined
    });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return 'Unknown date';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString() + ' at ' + d.toLocaleTimeString();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="h-8 w-8 text-pink-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Moderation Queue</h1>
          <p className="text-gray-600">Review and moderate community posts</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">{(pendingPosts as CommunityPost[]).length}</div>
                <div className="text-sm text-gray-600">Pending Review</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {(pendingPosts as CommunityPost[]).length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600">No posts are currently pending moderation.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {(pendingPosts as CommunityPost[]).map((post: CommunityPost) => (
            <Card key={post.id} className="border-l-4 border-l-orange-500">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                        Pending Review
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Posted {formatDate(post.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-500">User ID: {post.userId}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
                </div>

                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {selectedPost === post.id && (
                  <div className="space-y-3 border-t pt-4">
                    <label className="block">
                      <span className="text-sm font-medium text-gray-700 mb-2 block">
                        Moderator Note (optional)
                      </span>
                      <Textarea
                        value={moderatorNote}
                        onChange={(e) => setModeratorNote(e.target.value)}
                        placeholder="Add a note about your moderation decision..."
                        rows={3}
                      />
                    </label>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  {selectedPost === post.id ? (
                    <>
                      <Button
                        onClick={() => handleModerate(post.id, 'approve')}
                        disabled={moderationMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Post
                      </Button>
                      <Button
                        onClick={() => handleModerate(post.id, 'reject')}
                        disabled={moderationMutation.isPending}
                        variant="destructive"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject Post
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedPost(null);
                          setModeratorNote("");
                        }}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => setSelectedPost(post.id)}
                      variant="outline"
                    >
                      Review Post
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}