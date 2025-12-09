import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

// Robust URL builder that handles various Expo config sources
const buildApiUrl = (path) => {
  // Check all possible Expo config sources
  const configUrl = Constants.expoConfig?.extra?.apiUrl || 
                    Constants.manifest?.extra?.apiUrl ||
                    Constants.manifest2?.extra?.apiUrl ||
                    null;
  
  // For development, fall back to localhost; in production this should be configured
  const baseUrl = configUrl || 'http://localhost:5000';
  
  // Normalize: remove trailing slashes and /api suffix
  const normalizedBase = baseUrl.replace(/\/+$/, '').replace(/\/api\/?$/, '');
  
  // Ensure path starts with /api/
  const normalizedPath = path.startsWith('/api/') ? path : `/api${path.startsWith('/') ? '' : '/'}${path}`;
  
  return `${normalizedBase}${normalizedPath}`;
};

export default function CommunityScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);

  const tags = ['support', 'grief', 'healing', 'memories', 'hope'];

  useEffect(() => {
    loadCommunityPosts();
  }, [selectedTag]);

  const loadCommunityPosts = async () => {
    try {
      // Build URL using robust helper
      const url = selectedTag 
        ? buildApiUrl(`/reddit/community?tag=${selectedTag}`)
        : buildApiUrl('/reddit/community');
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      
      // Show error to user
      alert(`Unable to load community posts: ${error.message}\n\nPlease check your internet connection and try again.`);
      
      // Set empty array instead of fallback data
      setPosts([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCommunityPosts();
    setRefreshing(false);
  };

  const formatDate = (date) => {
    const now = new Date();
    const diffTime = Math.abs(now - new Date(date));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  const openRedditPost = async (url) => {
    if (url) {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    }
  };

  const renderPost = (post) => (
    <TouchableOpacity 
      key={post.id} 
      style={styles.postCard}
      onPress={() => openRedditPost(post.redditUrl)}
      activeOpacity={0.7}
    >
      <View style={styles.postHeader}>
        <Text style={styles.postAuthor}>Anonymous</Text>
        <Text style={styles.postTime}>{formatDate(post.createdAt)}</Text>
        {post.redditUrl && (
          <Ionicons name="link-outline" size={16} color="#8B5A3C" />
        )}
      </View>
      
      <Text style={styles.postContent}>{post.content}</Text>
      
      {post.tags && post.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {post.tags.map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}
      
      <View style={styles.postFooter}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="heart-outline" size={18} color="#8B5A3C" />
          <Text style={styles.actionText}>{post.likes}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={18} color="#8B5A3C" />
          <Text style={styles.actionText}>{post.comments}</Text>
        </TouchableOpacity>
        
        {post.redditUrl && (
          <Text style={styles.viewOnRedditText}>Tap to view on Reddit</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Community</Text>
        <Text style={styles.headerSubtitle}>Shared experiences and support</Text>
      </View>

      {/* Tags Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tagsScroll}
        contentContainerStyle={styles.tagsScrollContent}
      >
        <TouchableOpacity
          style={[styles.filterTag, !selectedTag && styles.filterTagActive]}
          onPress={() => setSelectedTag(null)}
        >
          <Text style={[styles.filterTagText, !selectedTag && styles.filterTagActiveText]}>
            All
          </Text>
        </TouchableOpacity>
        {tags.map((tag) => (
          <TouchableOpacity
            key={tag}
            style={[styles.filterTag, selectedTag === tag && styles.filterTagActive]}
            onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}
          >
            <Text style={[styles.filterTagText, selectedTag === tag && styles.filterTagActiveText]}>
              #{tag}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Posts */}
      <ScrollView
        style={styles.postsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {posts.map(renderPost)}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 8 : 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6B4E3D',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8B5A3C',
    marginTop: 4,
  },
  tagsScroll: {
    maxHeight: 50,
  },
  tagsScrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  filterTag: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  filterTagActive: {
    backgroundColor: '#8B5A3C',
    borderColor: '#8B5A3C',
  },
  filterTagText: {
    fontSize: 14,
    color: '#8B5A3C',
  },
  filterTagActiveText: {
    color: 'white',
  },
  postsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  postCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  postAuthor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  postTime: {
    fontSize: 12,
    color: '#999',
  },
  postContent: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#666',
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  actionText: {
    fontSize: 14,
    color: '#8B5A3C',
    marginLeft: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B5A3C',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  viewOnRedditText: {
    fontSize: 12,
    color: '#8B5A3C',
    fontStyle: 'italic',
    marginLeft: 'auto',
  },
});