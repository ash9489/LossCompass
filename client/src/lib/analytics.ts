import { apiRequest } from './queryClient';

// Generate a unique session ID
const generateSessionId = (): string => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Get browser/device info
const getDeviceInfo = () => {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  const language = navigator.language;
  const screenResolution = `${screen.width}x${screen.height}`;
  
  return {
    userAgent,
    platform,
    language,
    screenResolution,
    timestamp: new Date().toISOString()
  };
};

// Session management
let currentSessionId: string | null = null;
let sessionStartTime: Date | null = null;
let userId: number | null = null;

export const Analytics = {
  // Initialize analytics for a user
  init(userIdParam: number) {
    userId = userIdParam;
  },

  // Session tracking
  async startSession(userIdParam: number, platform: 'web' | 'mobile' = 'web') {
    try {
      // Don't start a new session if one is already active
      if (currentSessionId && sessionStartTime) {
        console.log('Analytics: Session already active', { sessionId: currentSessionId });
        return;
      }

      userId = userIdParam;
      currentSessionId = generateSessionId();
      sessionStartTime = new Date();
      
      const response = await apiRequest('POST', '/api/analytics/sessions', {
        userId: userIdParam,
        sessionId: currentSessionId,
        platform,
        deviceInfo: getDeviceInfo()
      });
      
      console.log('Analytics: Session started', { sessionId: currentSessionId });
      return await response.json();
    } catch (error) {
      console.error('Analytics: Failed to start session', error);
    }
  },

  async endSession() {
    if (!currentSessionId || !sessionStartTime) return;
    
    try {
      const duration = Math.round((Date.now() - sessionStartTime.getTime()) / 1000);
      const payload = {
        duration
      };
      
      // Use sendBeacon for reliable delivery during page unload
      if (navigator.sendBeacon) {
        const endpoint = `${window.location.origin}/api/analytics/sessions/${currentSessionId}/end`;
        const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
        const success = navigator.sendBeacon(endpoint, blob);
        
        if (success) {
          console.log('Analytics: Session ended via sendBeacon', { 
            sessionId: currentSessionId, 
            duration: `${duration}s` 
          });
        } else {
          // Fallback to regular request
          await apiRequest('PUT', `/api/analytics/sessions/${currentSessionId}/end`, payload);
        }
      } else {
        // Fallback for browsers without sendBeacon
        await apiRequest('PUT', `/api/analytics/sessions/${currentSessionId}/end`, payload);
      }
      
      // Clear session state
      currentSessionId = null;
      sessionStartTime = null;
    } catch (error) {
      console.error('Analytics: Failed to end session', error);
    }
  },

  async updateSessionHeartbeat() {
    if (!currentSessionId || !sessionStartTime) return;
    
    try {
      const duration = Math.round((Date.now() - sessionStartTime.getTime()) / 1000);
      
      await apiRequest('PUT', `/api/analytics/sessions/${currentSessionId}/heartbeat`, {
        duration,
        isActive: true
      });
      
      console.log('Analytics: Session heartbeat updated', { 
        sessionId: currentSessionId, 
        duration: `${duration}s` 
      });
    } catch (error) {
      console.error('Analytics: Failed to update session heartbeat', error);
    }
  },

  // Event tracking
  async logEvent(
    eventType: string, 
    eventCategory: string, 
    eventTarget?: string, 
    eventData?: any
  ) {
    if (!userId || !currentSessionId) return;
    
    try {
      await apiRequest('POST', '/api/analytics/events', {
        userId,
        sessionId: currentSessionId,
        eventType,
        eventCategory,
        eventTarget,
        eventData
      });
    } catch (error) {
      console.error('Analytics: Failed to log event', error);
    }
  },

  // Feature usage tracking
  async trackFeatureUsage(featureName: string, timeSpent: number) {
    if (!userId) return;
    
    try {
      await apiRequest('POST', '/api/analytics/features', {
        userId,
        featureName,
        timeSpent
      });
      
      console.log('Analytics: Feature usage tracked', { 
        featureName, 
        timeSpent: `${timeSpent}s` 
      });
    } catch (error) {
      console.error('Analytics: Failed to track feature usage', error);
    }
  },

  // Event tracking alias
  async trackEvent(
    userIdParam: number,
    eventType: string, 
    eventCategory: string, 
    eventTarget?: string, 
    eventData?: any
  ) {
    // Ensure userId is set for this event
    const originalUserId = userId;
    userId = userIdParam;
    
    await this.logEvent(eventType, eventCategory, eventTarget, eventData);
    
    // Restore original userId
    userId = originalUserId;
  },

  // Convenience methods for common events
  async trackAppOpen() {
    await this.logEvent('app_open', 'engagement', 'application');
  },

  async trackPageView(pageName: string) {
    await this.logEvent('page_view', 'navigation', pageName);
  },

  async trackButtonClick(buttonName: string, location?: string) {
    await this.logEvent('button_click', 'engagement', buttonName, { location });
  },

  async trackChatMessageSent(messageLength: number) {
    await this.logEvent('chat_message_sent', 'content_creation', 'ai_therapist', { 
      messageLength 
    });
  },

  async trackJournalEntry(entryLength: number, mood: string) {
    await this.logEvent('journal_entry_created', 'content_creation', 'journal', { 
      entryLength, 
      mood 
    });
  },

  async trackCommunityPost(postLength: number, tags: string[]) {
    await this.logEvent('community_post_created', 'social', 'community', { 
      postLength, 
      tags 
    });
  },

  async trackWellnessToolUsed(toolName: string, duration?: number) {
    await this.logEvent('wellness_tool_used', 'wellness', toolName, { duration });
  },

  // Feature timing helpers
  featureTimers: new Map<string, Date>(),

  startFeatureTimer(featureName: string) {
    this.featureTimers.set(featureName, new Date());
  },

  async endFeatureTimer(featureName: string) {
    const startTime = this.featureTimers.get(featureName);
    if (startTime) {
      const timeSpent = Math.round((Date.now() - startTime.getTime()) / 1000);
      await this.trackFeatureUsage(featureName, timeSpent);
      this.featureTimers.delete(featureName);
    }
  },

  // Analytics queries
  async getUserStats(userIdParam: number) {
    try {
      const response = await apiRequest('GET', `/api/analytics/users/${userIdParam}/stats`);
      return await response.json();
    } catch (error) {
      console.error('Analytics: Failed to get user stats', error);
      return null;
    }
  },

  async getAppUsageStats() {
    try {
      const response = await apiRequest('GET', '/api/analytics/app-usage');
      return await response.json();
    } catch (error) {
      console.error('Analytics: Failed to get app usage stats', error);
      return null;
    }
  }
};

// Session cleanup is now handled in AppContext with proper user context