import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  const tools = [
    {
      id: '1',
      name: 'AI Support',
      description: 'Talk to our compassionate AI',
      icon: 'chatbubbles-outline',
      color: '#D5C8E8',
      onPress: () => navigation.navigate('AI Therapist'),
    },
    {
      id: '2',
      name: 'Breathe',
      description: 'Guided breathing exercise',
      icon: 'leaf-outline',
      color: '#C8E8D5',
      onPress: () => navigation.navigate('Breathe'),
    },
    {
      id: '3',
      name: 'Wellness Tools',
      description: 'Mindfulness & coping practices',
      icon: 'heart-outline',
      color: '#E8D5C4',
      onPress: () => navigation.navigate('Wellness'),
    },
  ];

  const featuredStories = [
    {
      id: '1',
      author: 'Anonymous',
      location: 'r/miscarriage',
      timeAgo: '2 days ago',
      content: "After my third miscarriage, I felt so isolated. No one in my family knew what to say, and I couldn't blame them. Finding this community has been the first time I've felt truly understood...",
      likes: 24,
      comments: 12,
    },
    {
      id: '2',
      author: 'Anonymous',
      location: 'r/pregnancyloss',
      timeAgo: '1 week ago',
      content: "It's been two months since our stillbirth. I've started taking small walks every morning, and for the first time since it happened, I noticed the color of the sky today...",
      likes: 37,
      comments: 8,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Beta Banner */}
      <View style={styles.betaBanner}>
        <Text style={styles.betaText}>BETA</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Feedback')}>
          <Text style={styles.feedbackText}>Share Feedback</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hello</Text>
            <Text style={styles.subtitle}>How are you feeling today?</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-circle-outline" size={32} color="#8B4513" />
          </TouchableOpacity>
        </View>

        {/* Tools Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tools for healing</Text>
          <View style={styles.toolsGrid}>
            {tools.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                style={[styles.toolCard, { backgroundColor: tool.color }]}
                onPress={tool.onPress}
              >
                <Ionicons name={tool.icon} size={32} color="#6B4E3D" />
                <Text style={styles.toolName}>{tool.name}</Text>
                <Text style={styles.toolDescription}>{tool.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Featured Stories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured stories</Text>
          {featuredStories.map((story) => (
            <View key={story.id} style={styles.storyCard}>
              <View style={styles.storyHeader}>
                <Text style={styles.storyAuthor}>{story.author}</Text>
                <Text style={styles.storyMeta}>
                  {story.location} • {story.timeAgo}
                </Text>
              </View>
              <Text style={styles.storyContent}>{story.content}</Text>
              <View style={styles.storyFooter}>
                <View style={styles.storyStats}>
                  <Ionicons name="heart-outline" size={16} color="#999" />
                  <Text style={styles.statText}>{story.likes}</Text>
                  <Ionicons name="chatbubble-outline" size={16} color="#999" />
                  <Text style={styles.statText}>{story.comments}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5',
  },
  betaBanner: {
    backgroundColor: '#8B5A3C',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  betaText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  feedbackText: {
    color: 'white',
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 24,
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6B4E3D',
    fontFamily: 'serif',
  },
  subtitle: {
    fontSize: 16,
    color: '#8B5A3C',
    marginTop: 4,
  },
  profileButton: {
    padding: 8,
  },
  section: {
    padding: 24,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B4E3D',
    marginBottom: 16,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  toolCard: {
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    minHeight: 120,
  },
  toolName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B4E3D',
    marginTop: 8,
  },
  toolDescription: {
    fontSize: 12,
    color: '#8B5A3C',
    textAlign: 'center',
    marginTop: 4,
  },
  storyCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  storyHeader: {
    marginBottom: 8,
  },
  storyAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B4E3D',
  },
  storyMeta: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  storyContent: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 12,
  },
  storyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 12,
    color: '#999',
    marginRight: 8,
  },
});