# Analytics Query Examples for Loss Application

This document provides example queries for common analytics needs using both SQL queries and API endpoints.

## Common Analytics Questions & Solutions

### 1. How many chats did a user go through?

**SQL Query:**
```sql
-- Count total chat sessions for a user
SELECT COUNT(*) as chat_sessions
FROM user_events 
WHERE user_id = ? AND event_type = 'chat_message_sent';

-- Count unique chat conversations for a user
SELECT COUNT(DISTINCT session_id) as unique_chat_sessions
FROM user_events 
WHERE user_id = ? AND event_type = 'chat_message_sent';
```

**API Endpoint:**
```javascript
// Get user activity stats (includes chat message count)
const response = await fetch(`/api/analytics/users/${userId}/stats`);
const stats = await response.json();
console.log('Chat messages sent:', stats.chatMessagesSent);
```

### 2. How active is a particular user on specific features?

**SQL Query:**
```sql
-- Feature usage breakdown for a user
SELECT 
  feature_name,
  usage_count,
  total_time_spent,
  last_used,
  first_used
FROM feature_analytics 
WHERE user_id = ?
ORDER BY usage_count DESC;

-- User events by category
SELECT 
  event_category,
  COUNT(*) as event_count,
  COUNT(DISTINCT DATE(timestamp)) as active_days
FROM user_events 
WHERE user_id = ?
GROUP BY event_category
ORDER BY event_count DESC;
```

**API Endpoint:**
```javascript
// Get detailed feature analytics for a user
const response = await fetch(`/api/analytics/features/${userId}`);
const featureData = await response.json();

// Get user events by category
const eventsResponse = await fetch(`/api/analytics/events/${userId}?limit=100`);
const events = await eventsResponse.json();
```

### 3. How often do people open the app?

**SQL Query:**
```sql
-- Daily active users (last 30 days)
SELECT 
  DATE(start_time) as date,
  COUNT(DISTINCT user_id) as daily_active_users
FROM user_sessions 
WHERE start_time >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(start_time)
ORDER BY date DESC;

-- App opens by user
SELECT 
  user_id,
  COUNT(*) as app_opens,
  MAX(start_time) as last_open,
  MIN(start_time) as first_open
FROM user_sessions
GROUP BY user_id
ORDER BY app_opens DESC;
```

**API Endpoint:**
```javascript
// Get overall app usage statistics
const response = await fetch('/api/analytics/app-usage');
const appStats = await response.json();
console.log('Total users:', appStats.totalUsers);
console.log('Active users today:', appStats.activeUsersToday);
console.log('Total sessions:', appStats.totalSessions);
console.log('Average session duration:', appStats.averageSessionDuration, 'seconds');
```

### 4. User Engagement Patterns

**SQL Query:**
```sql
-- Most engaged users (by total activity)
SELECT 
  u.username,
  COUNT(DISTINCT ue.session_id) as sessions,
  COUNT(ue.id) as total_events,
  SUM(CASE WHEN ue.event_type = 'chat_message_sent' THEN 1 ELSE 0 END) as chat_messages,
  COUNT(DISTINCT DATE(ue.timestamp)) as active_days
FROM users u
JOIN user_events ue ON u.id = ue.user_id
GROUP BY u.id, u.username
ORDER BY total_events DESC
LIMIT 10;

-- Feature popularity
SELECT 
  fa.feature_name,
  COUNT(DISTINCT fa.user_id) as unique_users,
  SUM(fa.usage_count) as total_usage,
  AVG(fa.total_time_spent) as avg_time_spent
FROM feature_analytics fa
GROUP BY fa.feature_name
ORDER BY total_usage DESC;
```

### 5. Session Analysis

**SQL Query:**
```sql
-- Average session duration by user
SELECT 
  user_id,
  COUNT(*) as session_count,
  AVG(duration) as avg_duration_seconds,
  MAX(duration) as max_duration_seconds,
  MIN(duration) as min_duration_seconds
FROM user_sessions 
WHERE duration IS NOT NULL
GROUP BY user_id
ORDER BY avg_duration_seconds DESC;

-- Session patterns by time of day
SELECT 
  EXTRACT(HOUR FROM start_time) as hour_of_day,
  COUNT(*) as session_count,
  AVG(duration) as avg_duration
FROM user_sessions
WHERE duration IS NOT NULL
GROUP BY EXTRACT(HOUR FROM start_time)
ORDER BY hour_of_day;
```

### 6. Content Creation Analysis

**SQL Query:**
```sql
-- Journal entries by user and mood
SELECT 
  u.username,
  je.mood,
  COUNT(*) as entry_count,
  AVG(LENGTH(je.content)) as avg_content_length
FROM users u
JOIN journal_entries je ON u.id = je.user_id
GROUP BY u.id, u.username, je.mood
ORDER BY entry_count DESC;

-- Community engagement
SELECT 
  u.username,
  COUNT(cp.id) as posts_created,
  SUM(cp.likes) as total_likes_received,
  AVG(LENGTH(cp.content)) as avg_post_length
FROM users u
JOIN community_posts cp ON u.id = cp.user_id
WHERE cp.status = 'approved'
GROUP BY u.id, u.username
ORDER BY posts_created DESC;
```

### 7. User Journey Analysis

**SQL Query:**
```sql
-- User onboarding completion rate
SELECT 
  COUNT(CASE WHEN ue.event_type = 'app_open' THEN 1 END) as app_opens,
  COUNT(CASE WHEN ue.event_type = 'chat_message_sent' THEN 1 END) as users_who_chatted,
  COUNT(CASE WHEN ue.event_type = 'journal_entry_created' THEN 1 END) as users_who_journaled,
  COUNT(CASE WHEN ue.event_type = 'community_post_created' THEN 1 END) as users_who_posted
FROM (SELECT DISTINCT user_id, event_type FROM user_events) ue;

-- User retention by registration date
SELECT 
  DATE(u.created_at) as registration_date,
  COUNT(DISTINCT u.id) as users_registered,
  COUNT(DISTINCT CASE WHEN us.start_time > u.created_at + INTERVAL '7 days' THEN u.id END) as users_active_after_week,
  COUNT(DISTINCT CASE WHEN us.start_time > u.created_at + INTERVAL '30 days' THEN u.id END) as users_active_after_month
FROM users u
LEFT JOIN user_sessions us ON u.id = us.user_id
GROUP BY DATE(u.created_at)
ORDER BY registration_date DESC;
```

## Quick Analytics Dashboard Queries

### User Activity Summary
```javascript
// Get comprehensive user activity stats
async function getUserActivityDashboard(userId) {
  const [userStats, featureUsage, recentEvents] = await Promise.all([
    fetch(`/api/analytics/users/${userId}/stats`).then(r => r.json()),
    fetch(`/api/analytics/features/${userId}`).then(r => r.json()),
    fetch(`/api/analytics/events/${userId}?limit=20`).then(r => r.json())
  ]);
  
  return {
    totalSessions: userStats.totalSessions,
    totalEvents: userStats.totalEvents,
    chatMessages: userStats.chatMessagesSent,
    journalEntries: userStats.journalEntriesCreated,
    communityPosts: userStats.communityPostsCreated,
    mostUsedFeature: userStats.mostUsedFeature,
    featureBreakdown: featureUsage,
    recentActivity: recentEvents
  };
}
```

### App Performance Summary
```javascript
// Get overall app performance metrics
async function getAppPerformanceDashboard() {
  const appStats = await fetch('/api/analytics/app-usage').then(r => r.json());
  
  return {
    totalUsers: appStats.totalUsers,
    activeToday: appStats.activeUsersToday,
    totalSessions: appStats.totalSessions,
    avgSessionDuration: Math.round(appStats.averageSessionDuration / 60), // Convert to minutes
    topFeatures: appStats.topFeatures,
    retentionRate: (appStats.activeUsersToday / appStats.totalUsers * 100).toFixed(1) + '%'
  };
}
```

## Database Tables Reference

### user_sessions
- `id`: Session ID
- `user_id`: User who created the session
- `session_id`: Unique session identifier
- `platform`: 'web' or 'mobile'
- `device_info`: Browser/device information (JSON)
- `start_time`: When session started
- `end_time`: When session ended
- `duration`: Session length in seconds
- `page_views`: Number of pages viewed
- `is_active`: Whether session is still active

### user_events
- `id`: Event ID
- `user_id`: User who triggered the event
- `session_id`: Session this event belongs to
- `event_type`: Type of event (chat_message_sent, journal_entry_created, etc.)
- `event_category`: Category (engagement, content_creation, social, wellness, navigation)
- `event_target`: Specific target (button name, feature name, etc.)
- `event_data`: Additional context data (JSON)
- `timestamp`: When event occurred

### feature_analytics
- `id`: Analytics record ID
- `user_id`: User who used the feature
- `feature_name`: Name of the feature (ai_therapist, journal, community, etc.)
- `usage_count`: Number of times used
- `total_time_spent`: Total time spent in seconds
- `last_used`: Last usage timestamp
- `first_used`: First usage timestamp
- `created_at`: Record creation timestamp
- `updated_at`: Record update timestamp

## Usage Tips

1. **Performance**: Add database indexes on frequently queried columns:
   ```sql
   CREATE INDEX idx_user_events_user_id_timestamp ON user_events(user_id, timestamp);
   CREATE INDEX idx_user_sessions_user_id_start_time ON user_sessions(user_id, start_time);
   CREATE INDEX idx_feature_analytics_user_id_feature ON feature_analytics(user_id, feature_name);
   ```

2. **Data Retention**: Consider implementing data retention policies for privacy:
   ```sql
   -- Example: Delete events older than 2 years
   DELETE FROM user_events WHERE timestamp < CURRENT_DATE - INTERVAL '2 years';
   ```

3. **Privacy**: Always aggregate data when possible and avoid exposing individual user behavior without proper permissions.

4. **Real-time Monitoring**: Use the API endpoints in your admin dashboard for real-time analytics and monitoring user engagement patterns.