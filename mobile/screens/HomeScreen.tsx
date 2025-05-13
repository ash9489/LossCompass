import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

type RootStackParamList = {
  Main: undefined;
  AITherapist: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { tools, featuredStories, setActiveTab } = useApp();
  
  React.useEffect(() => {
    setActiveTab('Home');
  }, []);
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.greeting}>How are you today?</Text>
      </View>
      
      {/* Talk now button */}
      <TouchableOpacity 
        style={styles.talkNowButton}
        onPress={() => navigation.navigate('AITherapist')}
      >
        <View style={styles.talkNowContent}>
          <Ionicons name="chatbubble-ellipses" size={24} color="white" />
          <View style={styles.talkNowTextContainer}>
            <Text style={styles.talkNowTitle}>Talk with AI Companion</Text>
            <Text style={styles.talkNowSubtitle}>A safe space to share your feelings</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="white" />
      </TouchableOpacity>
      
      {/* Today's tools */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Tools</Text>
        <View style={styles.toolsGrid}>
          {tools.map(tool => (
            <TouchableOpacity
              key={tool.id}
              style={[
                styles.toolCard, 
                { backgroundColor: tool.bgColor }
              ]}
              onPress={() => {
                if (tool.route === 'Journal') {
                  navigation.navigate('Journal');
                } else if (tool.route === 'Resources') {
                  navigation.navigate('Resources');
                } else if (tool.route === 'Breathe') {
                  navigation.navigate('Breathe');
                }
              }}
            >
              <Ionicons name={tool.icon as any} size={24} color="#5B4B8A" />
              <Text style={styles.toolName}>{tool.name}</Text>
              <Text style={styles.toolDescription}>{tool.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      {/* Featured stories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Stories</Text>
        
        {featuredStories.map(story => (
          <View key={story.id} style={styles.storyCard}>
            <View style={styles.storyHeader}>
              <Text style={styles.storyAuthor}>{story.author}</Text>
              <Text style={styles.storyMeta}>{story.location} • {story.timeAgo}</Text>
            </View>
            
            <Text style={styles.storyContent} numberOfLines={4}>
              {story.content}
            </Text>
            
            <View style={styles.storyFooter}>
              <View style={styles.storyStats}>
                <Ionicons name="heart-outline" size={16} color="#747474" />
                <Text style={styles.statText}>{story.likes}</Text>
                <Ionicons name="chatbubble-outline" size={16} color="#747474" style={{ marginLeft: 12 }} />
                <Text style={styles.statText}>{story.comments}</Text>
              </View>
              <TouchableOpacity>
                <Text style={styles.readMore}>Read more</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
      
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFBF5', // neutral-cream color
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 22,
    fontFamily: 'serif',
    color: '#5B4B8A', // primary-dark color
  },
  talkNowButton: {
    backgroundColor: '#A99ED1', // primary color
    margin: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  talkNowContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  talkNowTextContainer: {
    marginLeft: 12,
  },
  talkNowTitle: {
    color: 'white',
    fontWeight: '500',
    fontSize: 16,
  },
  talkNowSubtitle: {
    color: 'white',
    opacity: 0.9,
    fontSize: 13,
    marginTop: 2,
  },
  section: {
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#3D3D3D', // neutral-dark color
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  toolCard: {
    width: '31%',
    padding: 16,
    borderRadius: 12,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  toolName: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 4,
    color: '#3D3D3D', // neutral-dark color
  },
  toolDescription: {
    fontSize: 12,
    color: '#747474', // neutral-medium color
  },
  storyCard: {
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
  storyHeader: {
    marginBottom: 12,
  },
  storyAuthor: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3D3D3D',
  },
  storyMeta: {
    fontSize: 12,
    color: '#747474',
    marginTop: 2,
  },
  storyContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#3D3D3D',
    marginBottom: 12,
  },
  storyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  storyStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#747474',
    marginLeft: 4,
  },
  readMore: {
    fontSize: 14,
    color: '#A99ED1', // primary color
    fontWeight: '500',
  },
});