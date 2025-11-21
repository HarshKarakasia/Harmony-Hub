import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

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

// Helper to create Supabase client
const getSupabaseClient = (serviceRole = false) => {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    serviceRole ? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')! : Deno.env.get('SUPABASE_ANON_KEY')!
  );
};

// Helper to verify user from access token
const verifyUser = async (authHeader: string | null) => {
  if (!authHeader) return null;
  const accessToken = authHeader.split(' ')[1];
  const supabase = getSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;
  return user;
};

// Health check endpoint
app.get("/make-server-5ca581c8/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ROUTES ====================

// Sign up new user
app.post("/make-server-5ca581c8/auth/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    const supabase = getSupabaseClient(true);
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Create user profile in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role,
      avatar: null,
      createdAt: new Date().toISOString()
    });

    // Create role-specific profile
    if (role === 'musician') {
      await kv.set(`musician:${data.user.id}`, {
        userId: data.user.id,
        instruments: [],
        bio: '',
        pitch: '',
        xp: 0,
        level: 1,
        rank: 'Novice',
        streak: 0,
        samples: [],
        skillsCompleted: []
      });
    } else if (role === 'connector') {
      await kv.set(`connector:${data.user.id}`, {
        userId: data.user.id,
        organizationType: '',
        bio: '',
        eventsCreated: []
      });
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// ==================== USER ROUTES ====================

// Get current user profile
app.get("/make-server-5ca581c8/user/profile", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const userProfile = await kv.get(`user:${user.id}`);
    let roleProfile = null;

    if (userProfile?.role === 'musician') {
      roleProfile = await kv.get(`musician:${user.id}`);
    } else if (userProfile?.role === 'connector') {
      roleProfile = await kv.get(`connector:${user.id}`);
    }

    return c.json({ user: userProfile, roleProfile });
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Update user profile
app.put("/make-server-5ca581c8/user/profile", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user.id}`);
    
    await kv.set(`user:${user.id}`, {
      ...currentProfile,
      ...updates,
      id: user.id // Ensure ID doesn't change
    });

    return c.json({ success: true });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Update musician profile
app.put("/make-server-5ca581c8/musician/profile", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const updates = await c.req.json();
    const currentProfile = await kv.get(`musician:${user.id}`);
    
    await kv.set(`musician:${user.id}`, {
      ...currentProfile,
      ...updates,
      userId: user.id
    });

    return c.json({ success: true });
  } catch (error) {
    console.error('Update musician profile error:', error);
    return c.json({ error: 'Failed to update musician profile' }, 500);
  }
});

// ==================== LESSONS ROUTES ====================

// Get all lessons
app.get("/make-server-5ca581c8/lessons", async (c) => {
  try {
    const lessons = await kv.getByPrefix('lesson:');
    return c.json({ lessons });
  } catch (error) {
    console.error('Get lessons error:', error);
    return c.json({ error: 'Failed to get lessons' }, 500);
  }
});

// Get lesson by ID
app.get("/make-server-5ca581c8/lessons/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const lesson = await kv.get(`lesson:${id}`);
    return c.json({ lesson });
  } catch (error) {
    console.error('Get lesson error:', error);
    return c.json({ error: 'Failed to get lesson' }, 500);
  }
});

// Complete a lesson
app.post("/make-server-5ca581c8/lessons/:id/complete", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const lessonId = c.req.param('id');
    const lesson = await kv.get(`lesson:${lessonId}`);
    
    if (!lesson) {
      return c.json({ error: 'Lesson not found' }, 404);
    }

    // Record progress
    await kv.set(`progress:${user.id}:${lessonId}`, {
      userId: user.id,
      lessonId,
      completed: true,
      completedAt: new Date().toISOString()
    });

    // Update musician XP
    const musicianProfile = await kv.get(`musician:${user.id}`);
    const newXP = (musicianProfile?.xp || 0) + (lesson.xp || 0);
    const newLevel = Math.floor(newXP / 100) + 1;
    
    // Determine rank based on level
    let rank = 'Novice';
    if (newLevel >= 20) rank = 'Maestro';
    else if (newLevel >= 10) rank = 'Virtuoso';
    else if (newLevel >= 5) rank = 'Adept';

    await kv.set(`musician:${user.id}`, {
      ...musicianProfile,
      xp: newXP,
      level: newLevel,
      rank,
      userId: user.id
    });

    return c.json({ success: true, xpEarned: lesson.xp, newXP, newLevel, rank });
  } catch (error) {
    console.error('Complete lesson error:', error);
    return c.json({ error: 'Failed to complete lesson' }, 500);
  }
});

// Get user progress
app.get("/make-server-5ca581c8/progress", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const progress = await kv.getByPrefix(`progress:${user.id}:`);
    return c.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    return c.json({ error: 'Failed to get progress' }, 500);
  }
});

// ==================== CHALLENGES ROUTES ====================

// Get all challenges
app.get("/make-server-5ca581c8/challenges", async (c) => {
  try {
    const challenges = await kv.getByPrefix('challenge:');
    return c.json({ challenges });
  } catch (error) {
    console.error('Get challenges error:', error);
    return c.json({ error: 'Failed to get challenges' }, 500);
  }
});

// Complete a challenge
app.post("/make-server-5ca581c8/challenges/:id/complete", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const challengeId = c.req.param('id');
    const challenge = await kv.get(`challenge:${challengeId}`);
    
    if (!challenge) {
      return c.json({ error: 'Challenge not found' }, 404);
    }

    // Record completion
    await kv.set(`userchallenge:${user.id}:${challengeId}`, {
      userId: user.id,
      challengeId,
      completed: true,
      completedAt: new Date().toISOString()
    });

    // Award badge
    if (challenge.badge) {
      await kv.set(`badge:${user.id}:${challengeId}:${Date.now()}`, {
        userId: user.id,
        badgeType: challenge.badge,
        challengeId,
        earnedAt: new Date().toISOString()
      });
    }

    // Update musician XP
    const musicianProfile = await kv.get(`musician:${user.id}`);
    const newXP = (musicianProfile?.xp || 0) + (challenge.xp || 0);
    const newLevel = Math.floor(newXP / 100) + 1;
    
    let rank = 'Novice';
    if (newLevel >= 20) rank = 'Maestro';
    else if (newLevel >= 10) rank = 'Virtuoso';
    else if (newLevel >= 5) rank = 'Adept';

    await kv.set(`musician:${user.id}`, {
      ...musicianProfile,
      xp: newXP,
      level: newLevel,
      rank,
      userId: user.id
    });

    return c.json({ success: true, xpEarned: challenge.xp, badge: challenge.badge });
  } catch (error) {
    console.error('Complete challenge error:', error);
    return c.json({ error: 'Failed to complete challenge' }, 500);
  }
});

// ==================== LEADERBOARD ROUTES ====================

app.get("/make-server-5ca581c8/leaderboard", async (c) => {
  try {
    const musicians = await kv.getByPrefix('musician:');
    const users = await kv.getByPrefix('user:');
    
    // Combine musician data with user data
    const leaderboardData = musicians.map(musician => {
      const user = users.find(u => u.id === musician.userId);
      return {
        userId: musician.userId,
        name: user?.name || 'Unknown',
        avatar: user?.avatar,
        xp: musician.xp || 0,
        level: musician.level || 1,
        rank: musician.rank || 'Novice',
        instruments: musician.instruments || []
      };
    });

    // Sort by XP
    leaderboardData.sort((a, b) => b.xp - a.xp);

    return c.json({ leaderboard: leaderboardData });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    return c.json({ error: 'Failed to get leaderboard' }, 500);
  }
});

// ==================== MUSICIANS ROUTES ====================

// Get all musicians
app.get("/make-server-5ca581c8/musicians", async (c) => {
  try {
    const musicians = await kv.getByPrefix('musician:');
    const users = await kv.getByPrefix('user:');
    
    const musiciansData = musicians.map(musician => {
      const user = users.find(u => u.id === musician.userId);
      return {
        ...musician,
        name: user?.name,
        email: user?.email,
        avatar: user?.avatar
      };
    });

    return c.json({ musicians: musiciansData });
  } catch (error) {
    console.error('Get musicians error:', error);
    return c.json({ error: 'Failed to get musicians' }, 500);
  }
});

// Get musician by ID
app.get("/make-server-5ca581c8/musicians/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const musician = await kv.get(`musician:${id}`);
    const user = await kv.get(`user:${id}`);
    
    return c.json({ 
      musician: {
        ...musician,
        name: user?.name,
        email: user?.email,
        avatar: user?.avatar
      }
    });
  } catch (error) {
    console.error('Get musician error:', error);
    return c.json({ error: 'Failed to get musician' }, 500);
  }
});

// ==================== EVENTS ROUTES ====================

// Create event
app.post("/make-server-5ca581c8/events", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const eventData = await c.req.json();
    const eventId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    await kv.set(`event:${eventId}`, {
      id: eventId,
      connectorId: user.id,
      ...eventData,
      createdAt: new Date().toISOString(),
      status: 'open'
    });

    return c.json({ success: true, eventId });
  } catch (error) {
    console.error('Create event error:', error);
    return c.json({ error: 'Failed to create event' }, 500);
  }
});

// Get all events
app.get("/make-server-5ca581c8/events", async (c) => {
  try {
    const events = await kv.getByPrefix('event:');
    return c.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    return c.json({ error: 'Failed to get events' }, 500);
  }
});

// Get event by ID
app.get("/make-server-5ca581c8/events/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const event = await kv.get(`event:${id}`);
    return c.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    return c.json({ error: 'Failed to get event' }, 500);
  }
});

// ==================== BOOKINGS ROUTES ====================

// Create booking
app.post("/make-server-5ca581c8/bookings", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const { eventId, message } = await c.req.json();
    const bookingId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    await kv.set(`booking:${bookingId}`, {
      id: bookingId,
      eventId,
      musicianId: user.id,
      message,
      status: 'pending',
      createdAt: new Date().toISOString()
    });

    return c.json({ success: true, bookingId });
  } catch (error) {
    console.error('Create booking error:', error);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

// Get bookings for user
app.get("/make-server-5ca581c8/bookings", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const allBookings = await kv.getByPrefix('booking:');
    const userProfile = await kv.get(`user:${user.id}`);
    
    let bookings;
    if (userProfile?.role === 'musician') {
      bookings = allBookings.filter(b => b.musicianId === user.id);
    } else {
      // Get events created by this connector
      const events = await kv.getByPrefix('event:');
      const userEvents = events.filter(e => e.connectorId === user.id);
      const eventIds = userEvents.map(e => e.id);
      bookings = allBookings.filter(b => eventIds.includes(b.eventId));
    }

    return c.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    return c.json({ error: 'Failed to get bookings' }, 500);
  }
});

// Update booking status
app.put("/make-server-5ca581c8/bookings/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const id = c.req.param('id');
    const { status } = await c.req.json();
    const booking = await kv.get(`booking:${id}`);
    
    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }

    await kv.set(`booking:${id}`, {
      ...booking,
      status,
      updatedAt: new Date().toISOString()
    });

    return c.json({ success: true });
  } catch (error) {
    console.error('Update booking error:', error);
    return c.json({ error: 'Failed to update booking' }, 500);
  }
});

// ==================== MESSAGES ROUTES ====================

// Send message
app.post("/make-server-5ca581c8/messages", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const { toUserId, content } = await c.req.json();
    const messageId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    await kv.set(`message:${messageId}`, {
      id: messageId,
      fromUserId: user.id,
      toUserId,
      content,
      timestamp: new Date().toISOString(),
      read: false
    });

    return c.json({ success: true, messageId });
  } catch (error) {
    console.error('Send message error:', error);
    return c.json({ error: 'Failed to send message' }, 500);
  }
});

// Get messages for user
app.get("/make-server-5ca581c8/messages", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const allMessages = await kv.getByPrefix('message:');
    const userMessages = allMessages.filter(
      m => m.fromUserId === user.id || m.toUserId === user.id
    );

    return c.json({ messages: userMessages });
  } catch (error) {
    console.error('Get messages error:', error);
    return c.json({ error: 'Failed to get messages' }, 500);
  }
});

// Endpoint to force create demo accounts
app.post("/make-server-5ca581c8/create-demo-accounts", async (c) => {
  try {
    const supabase = getSupabaseClient(true);
    console.log('Force creating demo accounts...');
    
    const results = {
      musician: { created: false, error: null as any },
      connector: { created: false, error: null as any }
    };

    // Demo Musician
    try {
      // First, try to create
      const { data: musicianData, error: musicianError } = await supabase.auth.admin.createUser({
        email: 'demo.musician@harmonyhub.com',
        password: 'Demo1234!',
        user_metadata: { name: 'Demo Musician', role: 'musician' },
        email_confirm: true
      });

      if (musicianError && !musicianError.message.includes('already')) {
        results.musician.error = musicianError.message;
      } else {
        // Get the user ID (either from creation or existing)
        const { data: { users } } = await supabase.auth.admin.listUsers();
        const musician = users.find(u => u.email === 'demo.musician@harmonyhub.com');
        
        if (musician) {
          await kv.set(`user:${musician.id}`, {
            id: musician.id,
            email: 'demo.musician@harmonyhub.com',
            name: 'Demo Musician',
            role: 'musician',
            avatar: null,
            createdAt: musician.created_at || new Date().toISOString()
          });

          await kv.set(`musician:${musician.id}`, {
            userId: musician.id,
            instruments: ['Guitar', 'Piano'],
            bio: 'Demo musician account - explore the learning features!',
            pitch: 'Try out the platform with this demo account.',
            xp: 250,
            level: 3,
            rank: 'Novice',
            streak: 5,
            samples: [],
            skillsCompleted: []
          });
          
          results.musician.created = true;
        }
      }
    } catch (error: any) {
      results.musician.error = error.message;
    }

    // Demo Connector
    try {
      const { data: connectorData, error: connectorError } = await supabase.auth.admin.createUser({
        email: 'demo.connector@harmonyhub.com',
        password: 'Demo1234!',
        user_metadata: { name: 'Demo Event Organizer', role: 'connector' },
        email_confirm: true
      });

      if (connectorError && !connectorError.message.includes('already')) {
        results.connector.error = connectorError.message;
      } else {
        const { data: { users } } = await supabase.auth.admin.listUsers();
        const connector = users.find(u => u.email === 'demo.connector@harmonyhub.com');
        
        if (connector) {
          await kv.set(`user:${connector.id}`, {
            id: connector.id,
            email: 'demo.connector@harmonyhub.com',
            name: 'Demo Event Organizer',
            role: 'connector',
            avatar: null,
            createdAt: connector.created_at || new Date().toISOString()
          });

          await kv.set(`connector:${connector.id}`, {
            userId: connector.id,
            organizationType: 'Demo Venue',
            bio: 'Demo event organizer account - explore event management features!',
            eventsCreated: []
          });
          
          results.connector.created = true;
        }
      }
    } catch (error: any) {
      results.connector.error = error.message;
    }

    return c.json({ success: true, results });
  } catch (error) {
    console.error('Create demo accounts error:', error);
    return c.json({ error: 'Failed to create demo accounts' }, 500);
  }
});

// Debug endpoint to check demo accounts
app.get("/make-server-5ca581c8/debug/demo-accounts", async (c) => {
  try {
    const supabase = getSupabaseClient(true);
    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      return c.json({ error: error.message }, 500);
    }

    const demoUsers = users.filter(u => 
      u.email === 'demo.musician@harmonyhub.com' || 
      u.email === 'demo.connector@harmonyhub.com'
    );

    const musicianUser = demoUsers.find(u => u.email === 'demo.musician@harmonyhub.com');
    const connectorUser = demoUsers.find(u => u.email === 'demo.connector@harmonyhub.com');

    const result = {
      musicianExists: !!musicianUser,
      musicianId: musicianUser?.id,
      connectorExists: !!connectorUser,
      connectorId: connectorUser?.id,
      totalUsers: users.length
    };

    // Check KV store data
    if (musicianUser) {
      const userData = await kv.get(`user:${musicianUser.id}`);
      const musicianData = await kv.get(`musician:${musicianUser.id}`);
      result.musicianKvData = { user: !!userData, musician: !!musicianData };
    }

    if (connectorUser) {
      const userData = await kv.get(`user:${connectorUser.id}`);
      const connectorData = await kv.get(`connector:${connectorUser.id}`);
      result.connectorKvData = { user: !!userData, connector: !!connectorData };
    }

    return c.json(result);
  } catch (error) {
    console.error('Debug error:', error);
    return c.json({ error: 'Debug failed' }, 500);
  }
});

// ==================== SEED DATA (Initialize lessons and challenges) ====================

app.post("/make-server-5ca581c8/seed", async (c) => {
  try {
    // Check if already seeded
    const existingLessons = await kv.getByPrefix('lesson:');
    if (existingLessons.length > 0) {
      return c.json({ message: 'Database already seeded' });
    }

    const supabase = getSupabaseClient(true);

    // Create demo accounts
    console.log('Creating demo accounts...');
    
    // Demo Musician
    try {
      const { data: musicianData, error: musicianError } = await supabase.auth.admin.createUser({
        email: 'demo.musician@harmonyhub.com',
        password: 'Demo1234!',
        user_metadata: { name: 'Demo Musician', role: 'musician' },
        email_confirm: true
      });

      if (musicianError) {
        console.log('Demo musician creation error (may already exist):', musicianError.message);
        // Try to get existing user
        const { data: { users } } = await supabase.auth.admin.listUsers();
        const existingMusician = users.find(u => u.email === 'demo.musician@harmonyhub.com');
        if (existingMusician) {
          console.log('Demo musician already exists, ensuring profile data...');
          await kv.set(`user:${existingMusician.id}`, {
            id: existingMusician.id,
            email: 'demo.musician@harmonyhub.com',
            name: 'Demo Musician',
            role: 'musician',
            avatar: null,
            createdAt: existingMusician.created_at
          });

          await kv.set(`musician:${existingMusician.id}`, {
            userId: existingMusician.id,
            instruments: ['Guitar', 'Piano'],
            bio: 'Demo musician account - explore the learning features!',
            pitch: 'Try out the platform with this demo account.',
            xp: 250,
            level: 3,
            rank: 'Novice',
            streak: 5,
            samples: [],
            skillsCompleted: []
          });
        }
      } else if (musicianData?.user) {
        console.log('Demo musician created successfully');
        await kv.set(`user:${musicianData.user.id}`, {
          id: musicianData.user.id,
          email: 'demo.musician@harmonyhub.com',
          name: 'Demo Musician',
          role: 'musician',
          avatar: null,
          createdAt: new Date().toISOString()
        });

        await kv.set(`musician:${musicianData.user.id}`, {
          userId: musicianData.user.id,
          instruments: ['Guitar', 'Piano'],
          bio: 'Demo musician account - explore the learning features!',
          pitch: 'Try out the platform with this demo account.',
          xp: 250,
          level: 3,
          rank: 'Novice',
          streak: 5,
          samples: [],
          skillsCompleted: []
        });
      }
    } catch (error) {
      console.error('Error with demo musician account:', error);
    }

    // Demo Connector
    try {
      const { data: connectorData, error: connectorError } = await supabase.auth.admin.createUser({
        email: 'demo.connector@harmonyhub.com',
        password: 'Demo1234!',
        user_metadata: { name: 'Demo Event Organizer', role: 'connector' },
        email_confirm: true
      });

      if (connectorError) {
        console.log('Demo connector creation error (may already exist):', connectorError.message);
        // Try to get existing user
        const { data: { users } } = await supabase.auth.admin.listUsers();
        const existingConnector = users.find(u => u.email === 'demo.connector@harmonyhub.com');
        if (existingConnector) {
          console.log('Demo connector already exists, ensuring profile data...');
          await kv.set(`user:${existingConnector.id}`, {
            id: existingConnector.id,
            email: 'demo.connector@harmonyhub.com',
            name: 'Demo Event Organizer',
            role: 'connector',
            avatar: null,
            createdAt: existingConnector.created_at
          });

          await kv.set(`connector:${existingConnector.id}`, {
            userId: existingConnector.id,
            organizationType: 'Demo Venue',
            bio: 'Demo event organizer account - explore event management features!',
            eventsCreated: []
          });
        }
      } else if (connectorData?.user) {
        console.log('Demo connector created successfully');
        await kv.set(`user:${connectorData.user.id}`, {
          id: connectorData.user.id,
          email: 'demo.connector@harmonyhub.com',
          name: 'Demo Event Organizer',
          role: 'connector',
          avatar: null,
          createdAt: new Date().toISOString()
        });

        await kv.set(`connector:${connectorData.user.id}`, {
          userId: connectorData.user.id,
          organizationType: 'Demo Venue',
          bio: 'Demo event organizer account - explore event management features!',
          eventsCreated: []
        });
      }
    } catch (error) {
      console.error('Error with demo connector account:', error);
    }

    console.log('Demo account setup complete');

    // Seed lessons
    const lessons = [
      {
        id: 'lesson-1',
        title: 'Guitar Basics: Open Chords',
        instrument: 'guitar',
        difficulty: 'beginner',
        xp: 50,
        description: 'Learn the fundamental open chords on guitar',
        videoUrl: 'https://example.com/video1',
        category: 'chords'
      },
      {
        id: 'lesson-2',
        title: 'Piano Fundamentals: Scales',
        instrument: 'piano',
        difficulty: 'beginner',
        xp: 50,
        description: 'Master major and minor scales on piano',
        videoUrl: 'https://example.com/video2',
        category: 'scales'
      },
      {
        id: 'lesson-3',
        title: 'Drums: Basic Rhythms',
        instrument: 'drums',
        difficulty: 'beginner',
        xp: 50,
        description: 'Learn fundamental drum rhythms and patterns',
        videoUrl: 'https://example.com/video3',
        category: 'rhythm'
      },
      {
        id: 'lesson-4',
        title: 'Music Theory: Reading Sheet Music',
        instrument: 'theory',
        difficulty: 'beginner',
        xp: 75,
        description: 'Understanding musical notation',
        videoUrl: 'https://example.com/video4',
        category: 'theory'
      },
      {
        id: 'lesson-5',
        title: 'Advanced Guitar: Fingerstyle',
        instrument: 'guitar',
        difficulty: 'advanced',
        xp: 150,
        description: 'Master fingerstyle guitar techniques',
        videoUrl: 'https://example.com/video5',
        category: 'technique'
      }
    ];

    for (const lesson of lessons) {
      await kv.set(`lesson:${lesson.id}`, lesson);
    }

    // Seed challenges
    const challenges = [
      {
        id: 'challenge-1',
        title: '7-Day Practice Streak',
        description: 'Practice for 7 consecutive days',
        instrument: 'all',
        xp: 200,
        badge: 'streak-master'
      },
      {
        id: 'challenge-2',
        title: 'Master 10 Songs',
        description: 'Complete 10 different lessons',
        instrument: 'all',
        xp: 300,
        badge: 'song-master'
      },
      {
        id: 'challenge-3',
        title: 'Guitar Hero',
        description: 'Complete all guitar lessons',
        instrument: 'guitar',
        xp: 500,
        badge: 'guitar-virtuoso'
      },
      {
        id: 'challenge-4',
        title: 'Piano Prodigy',
        description: 'Complete all piano lessons',
        instrument: 'piano',
        xp: 500,
        badge: 'piano-maestro'
      }
    ];

    for (const challenge of challenges) {
      await kv.set(`challenge:${challenge.id}`, challenge);
    }

    return c.json({ success: true, message: 'Database seeded successfully' });
  } catch (error) {
    console.error('Seed error:', error);
    return c.json({ error: 'Failed to seed database' }, 500);
  }
});

Deno.serve(app.fetch);
