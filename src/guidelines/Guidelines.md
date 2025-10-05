# CreatorConnect Platform Guidelines

## Overview
CreatorConnect is a web/mobile platform that bridges the gap between small creators and businesses/startups, enabling authentic collaborations without expensive agency fees.

## Key Features

### MVP Features (Current)
1. **User Authentication**
   - Separate sign-up flows for Creators and Businesses
   - Secure authentication via Supabase
   - Profile completion onboarding

2. **User Profiles**
   - **Creator Profiles**: niche, follower count, pricing, Instagram/Telegram links, bio
   - **Business Profiles**: product type, campaign budget, campaign details, website

3. **Search & Discovery**
   - Advanced filtering by niche, follower count, budget
   - Real-time search results
   - Profile cards with key information

4. **Messaging System**
   - Direct chat between creators and businesses
   - Real-time message updates
   - Conversation history

### Design System

#### Color Palette
- **Primary**: Purple (#8B5CF6) - for branding and CTAs
- **Secondary**: Blue (#3B82F6) - for accents
- **Accent**: Pink (#EC4899) - for highlights
- **Dark Background**: Gray-900 (#111827)
- **Light Text**: White/Gray-100

#### Visual Style
- **Dark Theme First**: The platform defaults to dark mode for a modern, trendy look
- **Glassmorphism**: Cards use backdrop-blur with semi-transparent backgrounds
- **Animated Blurs**: Background features animated, blurred gradient orbs for depth
- **Smooth Transitions**: All interactions have smooth hover and transition effects

#### Components
- Use Shadcn UI components for consistency
- All cards should have glassmorphism effects (backdrop-blur-xl, bg-white/90 or bg-gray-900/90)
- Buttons should be bold and clear with good contrast

### Technical Architecture

#### Frontend
- React + TypeScript
- Tailwind CSS v4
- Shadcn UI components
- Responsive design (mobile-first)

#### Backend
- Supabase Edge Functions (Hono server)
- Supabase Auth for authentication
- KV Store for data persistence
- RESTful API architecture

#### Key Routes
- `/signup` - User registration
- `/me` - Get current user
- `/profile` - Update profile
- `/profile/:userId` - Get user profile
- `/search` - Search users with filters
- `/messages` - Send messages
- `/messages/:userId` - Get conversation
- `/conversations` - List all conversations

### Revenue Model (Future)
1. **Commission**: 5-15% per deal
2. **Premium Subscriptions**:
   - Creators: ₹499/month for premium listing
   - Businesses: ₹999/month for extra visibility
3. **Featured Ads**: Charge brands to highlight campaigns
4. **Community Groups**: Paid niche groups

### Future Features
- Group creation (Telegram/Discord-like communities)
- AI-powered matching recommendations
- Payment escrow system
- Ratings & reviews system
- Mobile app (React Native)
- Analytics dashboard
- Campaign tracking

## Development Guidelines

### Code Style
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use TypeScript interfaces for type safety
- Follow the existing pattern of page components

### State Management
- Use local state for component-specific data
- Store auth tokens in localStorage
- Use the apiRequest utility for all API calls

### Styling
- Always use dark mode compatible styles
- Include both light and dark variants
- Use Tailwind's dark: prefix for dark mode styles
- Maintain the animated blur background on all pages
- Use backdrop-blur for glassmorphism effects

### Error Handling
- Always wrap API calls in try-catch blocks
- Log errors to console with context
- Show user-friendly error messages
- Handle loading states properly

### Security
- Never expose SUPABASE_SERVICE_ROLE_KEY to frontend
- Always verify auth tokens on backend routes
- Sanitize user inputs
- Use proper CORS configuration
