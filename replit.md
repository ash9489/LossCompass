# Loss - A Compassionate Companion Through Pregnancy Loss

## Overview

Loss is a comprehensive support application designed to help individuals navigate the difficult journey of pregnancy loss. The application provides AI-driven emotional support, an anonymous community platform, journaling features, and wellness resources. The project is structured as a full-stack web application with a companion mobile app built using React Native and Expo.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Web Application**: React-based SPA using TypeScript and Vite for bundling
- **Marketing Website**: Static HTML/CSS marketing site for App Store compliance
- **Mobile Application**: React Native with Expo for cross-platform deployment
- **UI Framework**: Tailwind CSS with shadcn/ui components for consistent design
- **State Management**: React Context API with custom hooks for global state
- **Client-Side Routing**: Wouter for lightweight routing in the web app
- **Data Fetching**: TanStack Query (React Query) for server state management

### Backend Architecture
- **Server Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful endpoints with JSON responses
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless hosting
- **Session Management**: Express sessions with PostgreSQL store

### Database Schema
The application uses PostgreSQL with the following core entities:
- **Users**: Authentication and basic user information (username, password, relationship)
- **User Profiles**: Extended user data including tags for personalization
- **Journal Entries**: Private journaling with mood tracking
- **Community Posts**: Anonymous sharing with moderation workflow
- **AI Conversations**: Chat history storage for AI interactions

## Key Components

### Marketing Website (/marketing)
- **Static landing page** for potential users and App Store submission
- **Comprehensive privacy policy** meeting iOS App Store requirements
- **Modern design** with gradients, animations, and glassmorphism effects
- **iOS-focused** content without EU/GDPR or Android references
- **App Store compliance** ready for submission with required legal pages

### AI Therapist System
- **OpenAI Integration**: Uses GPT-4o for compassionate AI responses
- **Context Preservation**: Extracts and maintains user context across conversations
- **Specialized Prompting**: Pregnancy loss-specific therapeutic approach
- **Conversation History**: Persistent chat storage in PostgreSQL

### Community Platform
- **Content Moderation**: Three-tier approval system (pending, approved, rejected)
- **Anonymous Sharing**: Users can share experiences without identity exposure
- **Tag-based Filtering**: Content categorization by experience type
- **Reddit Integration**: Curated content from supportive Reddit communities

### Journal Feature
- **Mood Tracking**: Four emotional states (grieving, overwhelmed, numb, hopeful)
- **Private Entries**: Secure personal journaling with optional sharing
- **Rich Content**: Support for titles, content, and emotional tagging

### Wellness Tools
- **Breathing Exercises**: Guided 4-7-8 breathing technique
- **Grounding Techniques**: 5-4-3-2-1 sensory awareness
- **Progressive Relaxation**: Step-by-step tension release

## Data Flow

### User Onboarding
1. Relationship identification (mother, father, other)
2. Consent for AI interaction and data usage
3. Tag selection for personalized content
4. Profile creation and storage

### AI Interaction Flow
1. User message input validation
2. Context extraction from conversation history
3. OpenAI API call with specialized prompts
4. Response processing and storage
5. Real-time message display

### Community Content Flow
1. Post creation with tag assignment
2. Automatic moderation queue placement
3. Moderator review and approval/rejection
4. Public display of approved content
5. User interaction (likes, comments)

## External Dependencies

### Core Services
- **Neon Database**: Serverless PostgreSQL hosting
- **OpenAI API**: GPT-4o for AI conversations
- **Reddit API**: Community content aggregation
- **Replit**: Development and hosting platform

### Development Tools
- **Drizzle Kit**: Database migrations and schema management
- **ESBuild**: Production bundling for server code
- **PostCSS**: CSS processing with Tailwind
- **TypeScript**: Type safety across frontend and backend

### Mobile Dependencies
- **Expo**: React Native development platform
- **React Navigation**: Mobile app navigation
- **Vector Icons**: Ionicons for consistent iconography

## Deployment Strategy

### Web Application
- **Development**: Vite dev server with HMR and TypeScript compilation
- **Production**: Static build output served by Express with API routes
- **Environment**: Replit hosting with automatic deployment
- **Database**: Neon serverless PostgreSQL with connection pooling

### Mobile Application
- **Development**: Expo development server with QR code scanning
- **Testing**: Expo Go app for device testing
- **Production**: EAS Build for iOS App Store and Google Play submission
- **Configuration**: Expo Application Services for build management

### Environment Configuration
- Database URL for PostgreSQL connection
- OpenAI API key for AI functionality
- Reddit API credentials for community content
- Session secrets for authentication security

The application prioritizes user safety and emotional support through careful AI prompting, content moderation, and anonymous interaction capabilities. The architecture supports both immediate deployment and future scaling needs while maintaining data privacy and therapeutic effectiveness.

## Recent Updates

### August 27, 2025 - iOS Authentication & Legal Compliance
- Rebuilt authentication system for iOS mobile-first experience
- Added value-driven 3-step signup flow: Welcome → Credentials → Relationship selection
- Created comprehensive Terms of Service based on leading AI providers (OpenAI/Anthropic)
- Enhanced Privacy Policy with iOS-specific protections and mental health safeguards
- Integrated privacy policy and terms links into authentication screens
- Established legal framework for App Store submission and iOS deployment

### July 30, 2025 - Testing Infrastructure Complete
- Created comprehensive Jest testing setup with TypeScript support
- Built test coverage for storage layer, API routes, React components, and hooks  
- Identified technical debt: unused sidebar component (~200 lines), module system inconsistencies
- Fixed TypeScript configuration for proper Jest integration
- Established foundation for maintaining code quality through automated testing

### April 24, 2026 - Senior Architectural Code Review & Bug Fixes
Fixed 8 bugs identified during senior-level code review:
1. **AI conversation history off-by-one bug**: `getAIConversationsByUserId` returns newest-first, but code was using `conversations[length-1]` (oldest) as current session. Fixed to use `conversations[0]`.
2. **Seeded community posts invisible**: Posts created via `seedCommunityPosts()` always got `status: 'pending'`, so they never appeared in the community feed (only approved posts shown). Seeded posts now insert directly with `status: 'approved'`.
3. **Missing testuser account**: Added `testuser/password123` to seed data as documented test account.
4. **Dead code removed**: `extractUserContext()` function defined at module level in routes.ts was never called (same logic was duplicated inline in the handler). Removed the dead function (~57 lines).
5. **Debug console.logs cleaned**: Removed 6 debug `console.log` statements from the heartbeat endpoint that were left from development.
6. **Double Reddit API fetch**: AppContext was calling `/api/reddit/community` directly AND `/api/community` which also calls Reddit internally — up to 2 redundant API calls for the same data. Simplified AppContext to only call `/api/community` and let the server handle the Reddit fallback.
7. **Community post optimistic update UX bug**: New posts were added immediately to the local community feed with `status: 'pending'`, then disappeared on refresh (only approved posts returned). Fixed to not add pending posts to state, and updated toast message to explain moderation review.
8. **Hardcoded userId in Expo mobile app**: `expo-app/screens/AITherapistScreen.js` sends `userId: 1` hardcoded in all AI message requests — no real user identity in mobile app (documented for future auth implementation).

### April 24, 2026 - Usability Improvements
Fixed 5 major usability issues:
1. **Auth persisted across refresh**: `user`, `userProfile`, and `isAuthenticated` now saved to localStorage via `useLocalStorage`. Users stay logged in on browser refresh instead of being sent back to the login screen.
2. **Journal entries loaded on login**: Added `useEffect` that fetches existing journal entries from `/api/users/:id/journal` whenever `user.id` is set. Previously entries were empty until the user created a new one in the same session.
3. **Reddit posts strip markdown**: Community feed was showing raw `**bold**`, `##headers`, and other markdown syntax from Reddit posts. Added `stripMarkdown()` in `CommunityPost.tsx` to clean text before display.
4. **Like/Comment buttons hidden for Reddit posts**: Reddit posts can't be liked/commented on via local API (they have no matching local DB entry). Added `isRedditPost()` detection via `redditUrl` field; like/comment buttons are hidden for external posts, and source is labeled "Reddit Community".
5. **Analytics console.log spam removed**: The analytics library logged every session heartbeat (every 30 seconds), session start, session end, and feature tracking event to the browser console. All non-error log statements removed.