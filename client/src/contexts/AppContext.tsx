import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  User, 
  UserProfile, 
  Message, 
  Tool, 
  Story, 
  JournalEntry, 
  CommunityPost, 
  Relationship,
  Tag,
  Mood,
  Resource
} from "@shared/schema";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { sendMessageToAI } from "@/lib/openai";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Analytics } from "@/lib/analytics";

// Mock anonymous user ID for demo purposes
const ANON_USER_ID = 1;

// Define the shape of the context
interface AppContextType {
  // User state
  user: User | null;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  activeTab: string;
  
  // Onboarding state
  isOnboarding: boolean;
  currentOnboardingScreen: number;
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
  navigateToScreen: (screen: string) => void;
  startOnboarding: () => void;
  nextOnboardingScreen: () => void;
  previousOnboardingScreen: () => void;
  finishOnboarding: () => void;
  setSelectedRelationship: (relationship: Relationship) => void;
  toggleTag: (tag: string) => void;
  sendMessage: (message: string) => Promise<void>;
  selectMood: (mood: Mood) => void;
  createJournalEntry: (title: string, content: string) => Promise<void>;
  createCommunityPost: (content: string, tags: string[]) => Promise<void>;
  likeCommunityPost: (postId: number) => Promise<void>;
  filterCommunityPostsByTag: (tag: string | null) => Promise<void>;
  
  // Auth functions
  setUser: (user: User | null) => void;
  setIsAuthenticated: (authenticated: boolean) => void;
}

// Create context with default values
const AppContext = createContext<AppContextType>({
  user: null,
  userProfile: null,
  isAuthenticated: false,
  activeTab: 'home',
  
  isOnboarding: true,
  currentOnboardingScreen: 1,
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
  navigateToScreen: () => {},
  startOnboarding: () => {},
  nextOnboardingScreen: () => {},
  previousOnboardingScreen: () => {},
  finishOnboarding: () => {},
  setSelectedRelationship: () => {},
  toggleTag: () => {},
  sendMessage: async () => {},
  selectMood: () => {},
  createJournalEntry: async () => {},
  createCommunityPost: async () => {},
  likeCommunityPost: async () => {},
  filterCommunityPostsByTag: async () => {},
  
  // Auth functions
  setUser: () => {},
  setIsAuthenticated: () => {},
});

// Provider component
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  
  // User state — persisted to localStorage so refresh doesn't log users out
  const [user, setUser] = useLocalStorage<User | null>("loss_user", null);
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>("loss_user_profile", null);
  const [isAuthenticated, setIsAuthenticated] = useLocalStorage<boolean>("loss_authenticated", false);
  const [activeTab, setActiveTab] = useState("home");
  
  // Onboarding state
  const [isOnboarding, setIsOnboarding] = useLocalStorage("isOnboarding", true);
  const [currentOnboardingScreen, setCurrentOnboardingScreen] = useState(1);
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
  
  // Load journal entries from server when user is authenticated
  useEffect(() => {
    if (!user?.id) return;
    const fetchJournalEntries = async () => {
      try {
        const response = await fetch(`/api/users/${user.id}/journal`);
        if (response.ok) {
          const data = await response.json();
          setJournalEntries(data);
        }
      } catch (error) {
        console.error("Error fetching journal entries:", error);
      }
    };
    fetchJournalEntries();
  }, [user?.id]);

  // Session lifecycle management
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    // Initialize session when user becomes authenticated
    const initializeSession = async () => {
      // Ensure Analytics is initialized for this user
      Analytics.init(user.id);
      
      // Start session if page is visible
      if (document.visibilityState === 'visible') {
        await Analytics.startSession(user.id, 'web');
      }
    };

    // Start session initialization
    initializeSession();

    // End session on page unload or visibility change
    const handleBeforeUnload = () => {
      Analytics.endSession();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        Analytics.endSession();
      } else if (document.visibilityState === 'visible' && isAuthenticated) {
        // Restart session if user comes back (session guard will prevent duplicates)
        Analytics.startSession(user.id, 'web');
      }
    };

    // Periodic heartbeat to update session duration (every 30 seconds)
    const heartbeatInterval = setInterval(() => {
      if (isAuthenticated && user?.id) {
        Analytics.updateSessionHeartbeat();
      }
    }, 30000);

    // Add event listeners
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(heartbeatInterval);
    };
  }, [isAuthenticated, user?.id]);
  
  // Initialize tools
  const tools: Tool[] = [
    {
      id: '1',
      name: 'Journal',
      description: 'Express your feelings privately',
      icon: 'pen-to-square',
      bgColor: 'bg-secondary-light bg-opacity-30',
      route: '/journal'
    },
    {
      id: '2',
      name: 'Breathe',
      description: 'Guided breathing exercise',
      icon: 'wind',
      bgColor: 'bg-accent-light bg-opacity-30',
      route: '/breathe'
    },
    {
      id: '3',
      name: 'Read',
      description: 'Articles on healing',
      icon: 'book',
      bgColor: 'bg-primary-light bg-opacity-30',
      route: '/resources'
    }
  ];
  
  // Initialize featured stories
  const [featuredStories, setFeaturedStories] = useState<Story[]>([
    {
      id: '1',
      author: 'Anonymous',
      location: 'r/miscarriage',
      timeAgo: '2 days ago',
      content: "After my third miscarriage, I felt so isolated. No one in my family knew what to say, and I couldn't blame them. Finding this community has been the first time I've felt truly understood...",
      likes: 24,
      comments: 12
    },
    {
      id: '2',
      author: 'Anonymous',
      location: 'r/pregnancyloss',
      timeAgo: '1 week ago',
      content: "It's been two months since our stillbirth. I've started taking small walks every morning, and for the first time since it happened, I noticed the color of the sky today. It was the most vivid blue...",
      likes: 37,
      comments: 8
    }
  ]);
  
  // Fetch featured stories from Reddit
  useEffect(() => {
    const fetchFeaturedStories = async () => {
      try {
        const response = await fetch('/api/reddit/stories');
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setFeaturedStories(data);
          }
        }
      } catch (error) {
        console.error("Error fetching featured stories:", error);
      }
    };
    
    fetchFeaturedStories();
  }, []);
  
  // Initialize resources
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Understanding Grief After Pregnancy Loss',
      description: 'A comprehensive guide to the emotional journey',
      icon: 'book',
      type: 'article',
      action: '#',
      actionLabel: 'Read more'
    },
    {
      id: '2',
      title: 'Physical Recovery After Miscarriage',
      description: 'What to expect and how to take care of yourself',
      icon: 'heart-broken',
      type: 'guide',
      action: '#',
      actionLabel: 'Read more'
    },
    {
      id: '3',
      title: 'Self-Care During Grief',
      description: 'Simple practices to support your wellbeing',
      icon: 'hand-holding-heart',
      type: 'guide',
      action: '#',
      actionLabel: 'Read more'
    },
    {
      id: '4',
      title: 'Communicating with Loved Ones',
      description: 'How to talk about your loss with family and friends',
      icon: 'comments',
      type: 'article',
      action: '#', 
      actionLabel: 'Read more'
    }
  ];
  
  // Load community posts
  useEffect(() => {
    fetchCommunityPosts();
  }, []);
  
  // Fetch community posts (server handles Reddit fallback internally)
  const fetchCommunityPosts = async () => {
    try {
      const response = await fetch('/api/community');
      if (response.ok) {
        const data = await response.json();
        setCommunityPosts(data);
      }
    } catch (error) {
      console.error("Error fetching community posts:", error);
    }
  };
  
  // Navigation functions
  const navigateToScreen = (screen: string) => {
    setActiveTab(screen);
    
    // Track page view for authenticated users
    if (isAuthenticated && user?.id) {
      Analytics.trackEvent(user.id, 'page_view', 'navigation', screen, {
        fromScreen: activeTab,
        toScreen: screen
      });
    }
  };
  
  // Onboarding functions
  const startOnboarding = () => {
    setIsOnboarding(true);
    setCurrentOnboardingScreen(1);
  };
  
  const nextOnboardingScreen = () => {
    setCurrentOnboardingScreen(prev => Math.min(prev + 1, 4));
  };
  
  const previousOnboardingScreen = () => {
    setCurrentOnboardingScreen(prev => Math.max(prev - 1, 1));
  };
  
  const finishOnboarding = async () => {
    if (selectedRelationship) {
      try {
        // For demo purposes, create an anonymous user
        const userData = {
          username: `anon_${Date.now()}`,
          password: `pass_${Date.now()}`,
          relationship: selectedRelationship
        };
        
        const userResponse = await apiRequest('POST', '/api/users', userData);
        const newUser = await userResponse.json();
        
        // Create user profile with selected tags
        if (selectedTags.length > 0) {
          const profileData = {
            userId: newUser.id,
            tags: selectedTags
          };
          
          const profileResponse = await apiRequest('POST', `/api/users/${newUser.id}/profile`, profileData);
          const newProfile = await profileResponse.json();
          
          setUserProfile(newProfile);
        }
        
        setUser(newUser);
        setIsAuthenticated(true);
        
        // Initialize analytics tracking - wait for session to be ready
        Analytics.init(newUser.id);
        await Analytics.startSession(newUser.id, 'web');
        await Analytics.trackAppOpen();
      } catch (error) {
        console.error("Error creating user:", error);
      }
    }
    
    setIsOnboarding(false);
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
    
    // Track chat message sent
    Analytics.trackChatMessageSent(messageText.length);
    
    try {
      // Get AI response
      const aiResponse = await sendMessageToAI(
        messageText, 
        user?.id || ANON_USER_ID
      );
      
      // Add AI response to messages
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error("Error getting AI response:", error);
      
      // Add fallback response if error
      const fallbackResponse: Message = {
        role: 'ai',
        content: "I'm having trouble responding right now. Please try again in a moment.",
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
      toast({
        title: "Please select a mood",
        description: "Select how you're feeling before saving your entry.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      const entryData = {
        userId: user?.id || ANON_USER_ID,
        title,
        content,
        mood: selectedMood,
        isPrivate: true
      };
      
      const response = await apiRequest('POST', '/api/journal', entryData);
      const newEntry = await response.json();
      
      setJournalEntries(prev => [newEntry, ...prev]);
      setSelectedMood(null);
      
      // Track journal entry creation
      Analytics.trackJournalEntry(content.length, selectedMood);
      
      toast({
        title: "Journal entry saved",
        description: "Your thoughts have been saved privately."
      });
      
      // Return to journal list
      navigateToScreen('journal');
    } catch (error) {
      console.error("Error creating journal entry:", error);
      toast({
        title: "Failed to save entry",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  };
  
  // Community functions
  const createCommunityPost = async (content: string, tags: string[]) => {
    try {
      const postData = {
        userId: user?.id || ANON_USER_ID,
        content,
        tags
      };
      
      await apiRequest('POST', '/api/community', postData);
      
      // Track community post creation
      Analytics.trackCommunityPost(content.length, tags);
      
      // Don't add to local state — post is pending moderation and won't appear in approved feed
      toast({
        title: "Post submitted for review",
        description: "Your story will appear in the community once it has been reviewed."
      });
      
      // Return to community list
      navigateToScreen('community');
    } catch (error) {
      console.error("Error creating community post:", error);
      toast({
        title: "Failed to share post",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  };
  
  const likeCommunityPost = async (postId: number) => {
    try {
      const response = await apiRequest('POST', `/api/community/${postId}/like`, {});
      const updatedPost = await response.json();
      
      setCommunityPosts(prev => 
        prev.map(post => post.id === postId ? updatedPost : post)
      );
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };
  
  const filterCommunityPostsByTag = async (tag: string | null) => {
    try {
      if (tag) {
        const response = await fetch(`/api/community?tag=${tag}`);
        if (response.ok) {
          const data = await response.json();
          setCommunityPosts(data);
        }
      } else {
        fetchCommunityPosts();
      }
    } catch (error) {
      console.error("Error filtering posts:", error);
    }
  };
  
  // Context value
  const contextValue: AppContextType = {
    user,
    userProfile,
    isAuthenticated,
    activeTab,
    
    isOnboarding,
    currentOnboardingScreen,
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
    navigateToScreen,
    startOnboarding,
    nextOnboardingScreen,
    previousOnboardingScreen,
    finishOnboarding,
    setSelectedRelationship,
    toggleTag,
    sendMessage,
    selectMood,
    createJournalEntry,
    createCommunityPost,
    likeCommunityPost,
    filterCommunityPostsByTag,
    
    // Auth functions
    setUser,
    setIsAuthenticated
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook for using the context
export const useApp = () => useContext(AppContext);
