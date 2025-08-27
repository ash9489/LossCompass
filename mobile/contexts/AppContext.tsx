import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
// Note: In a production React Native app with Expo, we would use:
// import AsyncStorage from '@react-native-async-storage/async-storage';
// For now, we'll use a simpler approach without the dependency

// API Configuration
const API_BASE_URL = 'https://bb11f985-ff88-451d-a45d-0ba9d8a042a2-00-254odv5ljsjbx.picard.replit.dev/api';

// Types
type Relationship = 'mother' | 'father' | 'other';
type Mood = 'grieving' | 'overwhelmed' | 'numb' | 'hopeful';

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  bgColor: string;
  route: string;
}

interface Story {
  id: string;
  author: string;
  location: string;
  timeAgo: string;
  content: string;
  likes: number;
  comments: number;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'article' | 'guide' | 'support';
  action: string;
  actionLabel: string;
}

interface JournalEntry {
  id: number;
  userId: number;
  title: string;
  content: string;
  mood: Mood;
  isPrivate: boolean;
  createdAt: Date;
}

interface CommunityPost {
  id: number;
  userId: number;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: Date;
}

// Mock anonymous user ID for demo purposes
const ANON_USER_ID = 1;

// Define the shape of the context
interface AppContextType {
  // User state
  isAuthenticated: boolean;
  activeTab: string;
  
  // Onboarding state
  isOnboarding: boolean;
  selectedRelationship: Relationship | null;
  selectedTags: string[];
  
  // Content
  tools: Tool[];
  featuredStories: Story[];
  journalEntries: JournalEntry[];
  communityPosts: CommunityPost[];
  resources: Resource[];
  
  // AI Chat
  messages: Message[];
  isSendingMessage: boolean;
  
  // Journal
  selectedMood: Mood | null;
  
  // Functions
  setActiveTab: (tab: string) => void;
  startOnboarding: () => void;
  finishOnboarding: () => void;
  setSelectedRelationship: (relationship: Relationship) => void;
  toggleTag: (tag: string) => void;
  sendMessage: (message: string) => Promise<void>;
  selectMood: (mood: Mood) => void;
  createJournalEntry: (title: string, content: string) => Promise<void>;
  createCommunityPost: (content: string, tags: string[]) => Promise<void>;
  likeCommunityPost: (postId: number) => Promise<void>;
  filterCommunityPostsByTag: (tag: string | null) => Promise<void>;
}

// Create context with default values
const AppContext = createContext<AppContextType>({
  isAuthenticated: false,
  activeTab: 'home',
  
  isOnboarding: true,
  selectedRelationship: null,
  selectedTags: [],
  
  tools: [],
  featuredStories: [],
  journalEntries: [],
  communityPosts: [],
  resources: [],
  
  messages: [],
  isSendingMessage: false,
  
  selectedMood: null,
  
  setActiveTab: () => {},
  startOnboarding: () => {},
  finishOnboarding: () => {},
  setSelectedRelationship: () => {},
  toggleTag: () => {},
  sendMessage: async () => {},
  selectMood: () => {},
  createJournalEntry: async () => {},
  createCommunityPost: async () => {},
  likeCommunityPost: async () => {},
  filterCommunityPostsByTag: async () => {},
});

// Provider component
export const AppProvider = ({ children }: { children: ReactNode }) => {
  // User state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  
  // Onboarding state
  const [isOnboarding, setIsOnboarding] = useState(true);
  const [selectedRelationship, setSelectedRelationship] = useState<Relationship | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // AI Chat
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: "Hello, I'm here to listen and support you. This is a safe space. Would you like to talk about what you're experiencing?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  
  // Journal
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  
  // Community
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  
  // Check if user has completed onboarding before
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        // For development, we'll default to onboarding complete
        // In production, this would use AsyncStorage
        setIsOnboarding(false);
      } catch (error) {
        console.error("Error reading onboarding status:", error);
      }
    };
    
    // Initialize the app
    checkOnboarding();
    
    // Fetch data from our Reddit proxy service
    fetchCommunityPosts();
    fetchFeaturedStories();
  }, []);
  
  // Initialize tools
  const tools: Tool[] = [
    {
      id: '1',
      name: 'Journal',
      description: 'Express your feelings privately',
      icon: 'pencil',
      bgColor: 'rgba(169, 232, 212, 0.3)',
      route: 'Journal'
    },
    {
      id: '2',
      name: 'Breathe',
      description: 'Guided breathing exercise',
      icon: 'wind',
      bgColor: 'rgba(229, 190, 198, 0.3)',
      route: 'Breathe'
    },
    {
      id: '3',
      name: 'Read',
      description: 'Articles on healing',
      icon: 'book',
      bgColor: 'rgba(169, 158, 209, 0.3)',
      route: 'Resources'
    }
  ];
  
  // Initialize with empty array, will be populated in useEffect
  const [featuredStories, setFeaturedStories] = useState<Story[]>([]);
  
  // Fetch featured stories from Reddit
  const fetchFeaturedStories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reddit/stories`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setFeaturedStories(data);
    } catch (error) {
      console.error("Error fetching featured stories:", error);
      // Fallback content if API fails
      setFeaturedStories([
        {
          id: '1',
          author: 'Anonymous',
          location: 'Michigan',
          timeAgo: '2 days ago',
          content: "After my third miscarriage, I felt so isolated. No one in my family knew what to say, and I couldn't blame them. Finding this community has been the first time I've felt truly understood...",
          likes: 24,
          comments: 12
        },
        {
          id: '2',
          author: 'Anonymous',
          location: 'Oregon',
          timeAgo: '1 week ago',
          content: "It's been two months since our stillbirth. I've started taking small walks every morning, and for the first time since it happened, I noticed the color of the sky today. It was the most vivid blue...",
          likes: 37,
          comments: 8
        }
      ]);
    }
  };
  
  // Initialize resources
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Find a Grief Counselor',
      description: 'Connect with therapists specializing in pregnancy loss and grief.',
      icon: 'medkit',
      type: 'support',
      action: 'https://www.psychologytoday.com/us/therapists/grief',
      actionLabel: 'Search Providers'
    },
    {
      id: '2',
      title: 'Understanding Grief After Pregnancy Loss',
      description: 'A comprehensive guide to the emotional journey',
      icon: 'book',
      type: 'article',
      action: '#',
      actionLabel: 'Read more'
    },
    {
      id: '3',
      title: 'Physical Recovery After Miscarriage',
      description: 'What to expect and how to take care of yourself',
      icon: 'heart',
      type: 'guide',
      action: '#',
      actionLabel: 'Read more'
    },
    {
      id: '4',
      title: 'Local Support Groups',
      description: 'Find in-person and virtual support groups in your area.',
      icon: 'people',
      type: 'support',
      action: 'https://www.postpartum.net/get-help/loss-grief-in-pregnancy-postpartum/',
      actionLabel: 'Find Groups'
    }
  ];
  
  // Fetch community posts from API
  const fetchCommunityPosts = async () => {
    try {
      // Use our Reddit integration to fetch real community posts
      const response = await fetch(`${API_BASE_URL}/reddit/community`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setCommunityPosts(data);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      // If fetch fails, still provide some content for users
      setCommunityPosts([
        {
          id: 1,
          userId: 1,
          content: "Today marks one month since our loss. I lit a candle this morning and sat in silence for a few minutes. It felt like the first peaceful moment I've had since it happened.",
          tags: ["healing", "rituals"],
          likes: 5,
          comments: 2,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
        },
        {
          id: 2,
          userId: 1,
          content: "Has anyone else struggled with how to respond when people ask if you have children after a loss? I never know what to say and end up feeling worse.",
          tags: ["question", "social"],
          likes: 8,
          comments: 4,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        }
      ]);
    }
  };
  
  // Onboarding functions
  const startOnboarding = () => {
    setIsOnboarding(true);
  };
  
  const finishOnboarding = async () => {
    try {
      // In production with proper setup, we would save to AsyncStorage:
      // await AsyncStorage.setItem('@onboarding_complete', 'true');
      
      // For now, we'll just update the state directly
      setIsOnboarding(false);
      setIsAuthenticated(true);
      
      console.log("Onboarding completed successfully");
    } catch (error) {
      console.error("Error saving onboarding status:", error);
    }
  };
  
  // Tag functions
  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };
  
  // AI message functions
  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsSendingMessage(true);
    
    try {
      // Call the AI API endpoint
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          conversationHistory: messages
        })
      });
      
      if (!response.ok) {
        throw new Error('AI service temporarily unavailable');
      }
      
      const data = await response.json();
      
      const aiResponse: Message = {
        role: 'ai',
        content: data.response || "I'm here to listen and support you.",
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      
      // Fallback responses if API call fails
      const fallbackResponses = [
        "I'm really sorry you're going through this. It's a profound loss, and your feelings are completely valid.",
        "Thank you for sharing that with me. Grief can feel overwhelming, especially after pregnancy loss. How have you been taking care of yourself?",
        "It sounds like you're carrying a heavy burden right now. Many people experience similar feelings after loss, though everyone's journey is unique.",
        "It's completely normal to feel this way. The emotions that come with pregnancy loss can be intense and unpredictable.",
        "I'm here to listen whenever you need to talk. Sometimes just expressing these feelings can help, even a little bit."
      ];
      
      const fallbackResponse: Message = {
        role: 'ai',
        content: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsSendingMessage(false);
    }
  };
  
  // Journal functions
  const selectMood = (mood: Mood) => {
    setSelectedMood(mood);
  };
  
  const createJournalEntry = async (title: string, content: string) => {
    if (!selectedMood) {
      alert("Please select a mood before saving your entry");
      return;
    }
    
    try {
      const newEntry: JournalEntry = {
        id: Date.now(),
        userId: ANON_USER_ID,
        title,
        content,
        mood: selectedMood,
        isPrivate: true,
        createdAt: new Date()
      };
      
      setJournalEntries(prev => [newEntry, ...prev]);
      setSelectedMood(null);
      
      // In a real app, we would save this to the API
      alert("Journal entry saved");
    } catch (error) {
      console.error("Error creating journal entry:", error);
      alert("Failed to save entry");
    }
  };
  
  // Community functions
  const createCommunityPost = async (content: string, tags: string[]) => {
    try {
      const newPost: CommunityPost = {
        id: Date.now(),
        userId: ANON_USER_ID,
        content,
        tags,
        likes: 0,
        comments: 0,
        createdAt: new Date()
      };
      
      setCommunityPosts(prev => [newPost, ...prev]);
      
      // In a real app, we would save this to the API
      alert("Post shared with the community");
    } catch (error) {
      console.error("Error creating community post:", error);
      alert("Failed to share post");
    }
  };
  
  const likeCommunityPost = async (postId: number) => {
    try {
      setCommunityPosts(prev => 
        prev.map(post => 
          post.id === postId 
            ? { ...post, likes: post.likes + 1 } 
            : post
        )
      );
      
      // In a real app, we would update this on the API
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };
  
  const filterCommunityPostsByTag = async (tag: string | null) => {
    try {
      if (tag) {
        // Filter posts by tag
        const mockFilteredPosts = [
          {
            id: 1,
            userId: 1,
            content: "Today marks one month since our loss. I lit a candle this morning and sat in silence for a few minutes. It felt like the first peaceful moment I've had since it happened.",
            tags: ["healing", "rituals"],
            likes: 5,
            comments: 2,
            createdAt: new Date()
          }
        ];
        
        setCommunityPosts(mockFilteredPosts);
      } else {
        fetchCommunityPosts();
      }
    } catch (error) {
      console.error("Error filtering posts:", error);
    }
  };
  
  // Context value
  const contextValue: AppContextType = {
    isAuthenticated,
    activeTab,
    
    isOnboarding,
    selectedRelationship,
    selectedTags,
    
    tools,
    featuredStories,
    journalEntries,
    communityPosts,
    resources,
    
    messages,
    isSendingMessage,
    
    selectedMood,
    
    setActiveTab,
    startOnboarding,
    finishOnboarding,
    setSelectedRelationship,
    toggleTag,
    sendMessage,
    selectMood,
    createJournalEntry,
    createCommunityPost,
    likeCommunityPost,
    filterCommunityPostsByTag
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook for using the context
export const useApp = () => useContext(AppContext);