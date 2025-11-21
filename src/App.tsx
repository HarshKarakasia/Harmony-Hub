import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/Auth/LoginPage';
import { SignupPage } from './components/Auth/SignupPage';
import { Navbar } from './components/Navigation/Navbar';
import { MusicianDashboard } from './components/Musician/Dashboard';
import { LearningCenter } from './components/Musician/LearningCenter';
import { Leaderboard } from './components/Musician/Leaderboard';
import { ConnectorDashboard } from './components/Connector/Dashboard';
import { ProfilePage } from './components/Profile/ProfilePage';
import { Toaster } from './components/ui/sonner';
import { getServerUrl, getAuthHeader } from './utils/supabase/client';
import { Music, Loader2 } from 'lucide-react';
import { Button } from './components/ui/button';
import { toast } from 'sonner@2.0.3';

function AppContent() {
  const { user, loading: authLoading, session } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [seedingDb, setSeedingDb] = useState(false);
  const [dbSeeded, setDbSeeded] = useState(false);

  useEffect(() => {
    // Enable dark mode by default
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    // Check if database needs seeding on first load
    checkAndSeedDatabase();
  }, []);

  const checkAndSeedDatabase = async () => {
    try {
      const response = await fetch(getServerUrl('/lessons'), {
        headers: getAuthHeader()
      });
      
      const data = await response.json();
      if (!data.lessons || data.lessons.length === 0) {
        // Database needs seeding
        await seedDatabase();
      } else {
        setDbSeeded(true);
      }
    } catch (error) {
      console.error('Error checking database:', error);
    }
  };

  const seedDatabase = async () => {
    if (seedingDb || dbSeeded) return;
    
    setSeedingDb(true);
    try {
      console.log('Starting database seed...');
      
      // First, ensure demo accounts are created
      try {
        const demoResponse = await fetch(getServerUrl('/create-demo-accounts'), {
          method: 'POST',
          headers: getAuthHeader()
        });
        const demoData = await demoResponse.json();
        console.log('Demo accounts creation result:', demoData);
      } catch (demoError) {
        console.error('Error creating demo accounts:', demoError);
      }
      
      // Then seed lessons and challenges
      const response = await fetch(getServerUrl('/seed'), {
        method: 'POST',
        headers: getAuthHeader()
      });

      const data = await response.json();
      console.log('Seed response:', data);

      if (response.ok) {
        setDbSeeded(true);
        console.log('Database seeded successfully - demo accounts should be ready');
        
        // Debug: Check demo account status
        try {
          const debugResponse = await fetch(getServerUrl('/debug/demo-accounts'), {
            headers: getAuthHeader()
          });
          const debugData = await debugResponse.json();
          console.log('Demo accounts status:', debugData);
        } catch (debugError) {
          console.log('Debug check failed (this is ok):', debugError);
        }
      } else {
        console.error('Seed failed with status:', response.status);
      }
    } catch (error) {
      console.error('Error seeding database:', error);
    } finally {
      setSeedingDb(false);
    }
  };

  if (authLoading || seedingDb) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
        <div className="text-center">
          <Music className="w-16 h-16 text-purple-500 animate-pulse mx-auto mb-4" />
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">
            {seedingDb ? 'Initializing database and demo accounts...' : 'Loading Harmony Hub...'}
          </p>
          {seedingDb && (
            <p className="text-gray-500 text-sm mt-2">This may take a few seconds on first load</p>
          )}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {authMode === 'login' ? (
          <LoginPage onSwitchToSignup={() => setAuthMode('signup')} />
        ) : (
          <SignupPage onSwitchToLogin={() => setAuthMode('login')} />
        )}
      </>
    );
  }

  const renderPage = () => {
    // Musician Pages
    if (user.role === 'musician') {
      switch (currentPage) {
        case 'dashboard':
          return <MusicianDashboard onNavigate={setCurrentPage} />;
        case 'learning':
          return <LearningCenter />;
        case 'leaderboard':
          return <Leaderboard />;
        case 'network':
          return <ComingSoonPage title="Networking Hub" icon={Music} />;
        case 'messages':
          return <ComingSoonPage title="Messages" icon={Music} />;
        case 'profile':
          return <ProfilePage />;
        default:
          return <MusicianDashboard onNavigate={setCurrentPage} />;
      }
    }

    // Connector Pages
    if (user.role === 'connector') {
      switch (currentPage) {
        case 'dashboard':
          return <ConnectorDashboard onNavigate={setCurrentPage} />;
        case 'discover':
          return <ComingSoonPage title="Discover Artists" icon={Music} />;
        case 'events':
          return <ComingSoonPage title="My Events" icon={Music} />;
        case 'bookings':
          return <ComingSoonPage title="Bookings" icon={Music} />;
        case 'profile':
          return <ProfilePage />;
        default:
          return <ConnectorDashboard onNavigate={setCurrentPage} />;
      }
    }

    return <MusicianDashboard onNavigate={setCurrentPage} />;
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}
    </div>
  );
}

// Coming Soon Placeholder Component
const ComingSoonPage: React.FC<{ title: string; icon: any }> = ({ title, icon: Icon }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 flex items-center justify-center">
      <div className="text-center max-w-md p-8">
        <Icon className="w-20 h-20 text-purple-500 mx-auto mb-6" />
        <h1 className="text-3xl text-white mb-4">{title}</h1>
        <p className="text-gray-400 mb-6">
          This feature is coming soon! We're working hard to bring you an amazing experience.
        </p>
        <div className="inline-flex gap-2 text-purple-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>In Development</span>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #334155'
          }
        }}
      />
    </AuthProvider>
  );
}
