import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';
import { format } from 'date-fns';

// Post data type
type Post = {
  id: number;
  userId: number;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: Date;
};

export default function CommunityScreen() {
  const { communityPosts, filterCommunityPostsByTag, likeCommunityPost, createCommunityPost } = useApp();
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  React.useEffect(() => {
    // Update active tab
  }, []);
  
  const handleFilterChange = (tag: string | null) => {
    if (activeFilter === tag) {
      setActiveFilter(null);
      filterCommunityPostsByTag(null);
    } else {
      setActiveFilter(tag);
      filterCommunityPostsByTag(tag);
    }
  };
  
  const handleLike = (postId: number) => {
    likeCommunityPost(postId);
  };
  
  const handleCreatePost = () => {
    if (postContent.trim().length === 0) return;
    
    createCommunityPost(postContent, selectedTags);
    setPostContent('');
    setSelectedTags([]);
    setShowCreateModal(false);
  };
  
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };
  
  const formatDate = (date: Date) => {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return format(date, 'MMM d');
    }
  };
  
  // Common tags for filtering
  const commonTags = [
    'healing',
    'support',
    'question',
    'miscarriage',
    'stillbirth',
    'trying again'
  ];
  
  // Tags for creating a post
  const allTags = [
    'healing',
    'support',
    'question',
    'miscarriage',
    'stillbirth',
    'trying again',
    'medical',
    'grief',
    'coping',
    'partner',
    'family',
    'work',
    'self-care',
  ];
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tagsScrollView}
        contentContainerStyle={styles.tagsContainer}
      >
        {commonTags.map(tag => (
          <TouchableOpacity
            key={tag}
            style={[
              styles.tagButton,
              activeFilter === tag && styles.tagButtonActive
            ]}
            onPress={() => handleFilterChange(tag)}
          >
            <Text 
              style={[
                styles.tagText,
                activeFilter === tag && styles.tagTextActive
              ]}
            >
              {tag}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {communityPosts.map(post => (
          <View key={post.id} style={styles.postCard}>
            <View style={styles.postHeader}>
              <Text style={styles.postAuthor}>Anonymous</Text>
              <Text style={styles.postDate}>{formatDate(post.createdAt)}</Text>
            </View>
            
            <Text style={styles.postContent}>
              {post.content}
            </Text>
            
            {post.tags.length > 0 && (
              <View style={styles.postTags}>
                {post.tags.map(tag => (
                  <View key={tag} style={styles.postTag}>
                    <Text style={styles.postTagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}
            
            <View style={styles.postFooter}>
              <TouchableOpacity
                style={styles.postAction}
                onPress={() => handleLike(post.id)}
              >
                <Ionicons name="heart-outline" size={18} color="#747474" />
                <Text style={styles.actionText}>{post.likes}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.postAction}>
                <Ionicons name="chatbubble-outline" size={18} color="#747474" />
                <Text style={styles.actionText}>{post.comments}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        
        <View style={{ height: 20 }} />
      </ScrollView>
      
      {/* Create post modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share with the community</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
              >
                <Ionicons name="close" size={24} color="#3D3D3D" />
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.postInput}
              placeholder="Share your thoughts, ask a question, or offer support..."
              value={postContent}
              onChangeText={setPostContent}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
            
            <Text style={styles.tagsLabel}>Add tags (optional)</Text>
            
            <View style={styles.tagsGrid}>
              {allTags.map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagButton,
                    selectedTags.includes(tag) && styles.tagButtonActive
                  ]}
                  onPress={() => toggleTag(tag)}
                >
                  <Text 
                    style={[
                      styles.tagText,
                      selectedTags.includes(tag) && styles.tagTextActive
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TouchableOpacity
              style={[
                styles.submitButton,
                postContent.trim().length === 0 && styles.submitButtonDisabled
              ]}
              onPress={handleCreatePost}
              disabled={postContent.trim().length === 0}
            >
              <Text style={styles.submitButtonText}>Share Anonymously</Text>
            </TouchableOpacity>
            
            <Text style={styles.privacyNote}>
              All posts are anonymous. Be kind and supportive to others.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  createButton: {
    backgroundColor: '#A99ED1', // primary color
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  createButtonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 4,
  },
  tagsScrollView: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5', // neutral-light color
  },
  tagsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    flexDirection: 'row',
  },
  tagButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  tagButtonActive: {
    backgroundColor: '#A99ED1', // primary color
  },
  tagText: {
    fontSize: 14,
    color: '#747474', // neutral-medium color
  },
  tagTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  postCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  postAuthor: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3D3D3D', // neutral-dark color
  },
  postDate: {
    fontSize: 12,
    color: '#747474', // neutral-medium color
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    color: '#3D3D3D', // neutral-dark color
    marginBottom: 12,
  },
  postTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  postTag: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  postTagText: {
    fontSize: 12,
    color: '#747474', // neutral-medium color
  },
  postFooter: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
    paddingTop: 12,
    gap: 16,
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    color: '#747474', // neutral-medium color
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3D3D3D', // neutral-dark color
  },
  postInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    height: 150,
    fontSize: 16,
    marginBottom: 16,
  },
  tagsLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
    color: '#3D3D3D', // neutral-dark color
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#A99ED1', // primary color
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  privacyNote: {
    fontSize: 14,
    color: '#747474', // neutral-medium color
    textAlign: 'center',
  },
});