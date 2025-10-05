import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to get user from access token
async function getUserFromToken(authHeader: string | null) {
  if (!authHeader) {
    throw new Error('No authorization header');
  }
  
  const token = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}

// Health check endpoint
app.get("/make-server-fea2565a/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-fea2565a/signup", async (c) => {
  try {
    const { email, password, name, accountType } = await c.req.json();
    
    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, accountType },
      email_confirm: true, // Auto-confirm since email server isn't configured
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    await kv.set(`profile:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      accountType,
      profileComplete: false,
      createdAt: new Date().toISOString(),
    });

    return c.json({ success: true, userId: data.user.id });
  } catch (err: any) {
    console.error('Signup route error:', err);
    return c.json({ error: err.message || 'Failed to sign up' }, 500);
  }
});

// Get current user profile
app.get("/make-server-fea2565a/me", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    const profile = await kv.get(`profile:${user.id}`);
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (err: any) {
    console.error('Get me error:', err);
    return c.json({ error: err.message || 'Unauthorized' }, 401);
  }
});

// Update user profile
app.post("/make-server-fea2565a/profile", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    const updates = await c.req.json();
    
    const currentProfile = await kv.get(`profile:${user.id}`) || {};
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`profile:${user.id}`, updatedProfile);

    return c.json({ success: true, profile: updatedProfile });
  } catch (err: any) {
    console.error('Update profile error:', err);
    return c.json({ error: err.message || 'Failed to update profile' }, 500);
  }
});

// Get specific user profile
app.get("/make-server-fea2565a/profile/:userId", async (c) => {
  try {
    await getUserFromToken(c.req.header('Authorization')); // Verify auth
    const userId = c.req.param('userId');
    
    const profile = await kv.get(`profile:${userId}`);
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (err: any) {
    console.error('Get profile error:', err);
    return c.json({ error: err.message || 'Failed to get profile' }, 500);
  }
});

// Search users
app.post("/make-server-fea2565a/search", async (c) => {
  try {
    const currentUser = await getUserFromToken(c.req.header('Authorization'));
    const { accountType, niche, minFollowers, maxFollowers, minBudget, maxBudget } = await c.req.json();
    
    // Get all profiles
    const allProfiles = await kv.getByPrefix('profile:');
    
    // Filter profiles
    let users = allProfiles
      .filter((p: any) => p.id !== currentUser.id) // Exclude current user
      .filter((p: any) => p.accountType === accountType) // Filter by account type
      .filter((p: any) => p.profileComplete === true); // Only show complete profiles

    // Apply niche filter
    if (niche) {
      users = users.filter((p: any) => {
        const userNiche = (p.niche || p.productType || '').toLowerCase();
        return userNiche.includes(niche.toLowerCase());
      });
    }

    // Apply follower filters (for creators)
    if (accountType === 'creator') {
      if (minFollowers !== undefined) {
        users = users.filter((p: any) => (p.followers || 0) >= minFollowers);
      }
      if (maxFollowers !== undefined) {
        users = users.filter((p: any) => (p.followers || 0) <= maxFollowers);
      }
    }

    // Apply budget filters (for businesses)
    if (accountType === 'business') {
      if (minBudget !== undefined) {
        users = users.filter((p: any) => (p.budget || 0) >= minBudget);
      }
      if (maxBudget !== undefined) {
        users = users.filter((p: any) => (p.budget || 0) <= maxBudget);
      }
    }

    return c.json({ users });
  } catch (err: any) {
    console.error('Search error:', err);
    return c.json({ error: err.message || 'Search failed' }, 500);
  }
});

// Send message
app.post("/make-server-fea2565a/messages", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    const { receiverId, content } = await c.req.json();
    
    const messageId = `msg:${user.id}:${receiverId}:${Date.now()}`;
    const message = {
      id: messageId,
      senderId: user.id,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
    };

    await kv.set(messageId, message);

    return c.json({ success: true, message });
  } catch (err: any) {
    console.error('Send message error:', err);
    return c.json({ error: err.message || 'Failed to send message' }, 500);
  }
});

// Get messages with a specific user
app.get("/make-server-fea2565a/messages/:userId", async (c) => {
  try {
    const currentUser = await getUserFromToken(c.req.header('Authorization'));
    const otherUserId = c.req.param('userId');
    
    // Get all messages
    const allMessages = await kv.getByPrefix('msg:');
    
    // Filter messages between current user and other user
    const messages = allMessages
      .filter((m: any) => 
        (m.senderId === currentUser.id && m.receiverId === otherUserId) ||
        (m.senderId === otherUserId && m.receiverId === currentUser.id)
      )
      .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    return c.json({ messages });
  } catch (err: any) {
    console.error('Get messages error:', err);
    return c.json({ error: err.message || 'Failed to get messages' }, 500);
  }
});

// Get all conversations
app.get("/make-server-fea2565a/conversations", async (c) => {
  try {
    const currentUser = await getUserFromToken(c.req.header('Authorization'));
    
    // Get all messages
    const allMessages = await kv.getByPrefix('msg:');
    
    // Find unique conversation partners
    const conversationMap = new Map();
    
    allMessages.forEach((msg: any) => {
      let partnerId: string | null = null;
      
      if (msg.senderId === currentUser.id) {
        partnerId = msg.receiverId;
      } else if (msg.receiverId === currentUser.id) {
        partnerId = msg.senderId;
      }
      
      if (partnerId) {
        const existing = conversationMap.get(partnerId);
        if (!existing || new Date(msg.timestamp) > new Date(existing.timestamp)) {
          conversationMap.set(partnerId, {
            userId: partnerId,
            lastMessage: msg.content,
            lastMessageTime: msg.timestamp,
          });
        }
      }
    });

    // Get user names for conversations
    const conversations = [];
    for (const [userId, conv] of conversationMap.entries()) {
      const profile = await kv.get(`profile:${userId}`);
      conversations.push({
        ...conv,
        userName: profile?.name || 'Unknown User',
      });
    }

    // Sort by most recent
    conversations.sort((a, b) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );

    return c.json({ conversations });
  } catch (err: any) {
    console.error('Get conversations error:', err);
    return c.json({ error: err.message || 'Failed to get conversations' }, 500);
  }
});

Deno.serve(app.fetch);
