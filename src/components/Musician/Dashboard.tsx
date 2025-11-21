import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Trophy, Flame, Star, TrendingUp, BookOpen, 
  Music, Users, Target, Play
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface MusicianProfile {
  userId: string;
  instruments: string[];
  bio: string;
  xp: number;
  level: number;
  rank: string;
  streak: number;
}

interface Lesson {
  id: string;
  title: string;
  instrument: string;
  difficulty: string;
  xp: number;
  description: string;
}

export const MusicianDashboard: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { session } = useAuth();
  const [profile, setProfile] = useState<MusicianProfile | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    if (!session?.access_token) return;

    try {
      // Fetch profile
      const profileRes = await fetch(getServerUrl('/user/profile'), {
        headers: getAuthHeader(session.access_token)
      });
      const profileData = await profileRes.json();
      setProfile(profileData.roleProfile);

      // Fetch lessons
      const lessonsRes = await fetch(getServerUrl('/lessons'), {
        headers: getAuthHeader(session.access_token)
      });
      const lessonsData = await lessonsRes.json();
      setLessons(lessonsData.lessons.slice(0, 3)); // Show only 3 lessons

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="text-center">
          <Music className="w-12 h-12 text-purple-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const xpToNextLevel = ((profile?.level || 1) * 100);
  const currentLevelXP = (profile?.xp || 0) % 100;
  const progressPercent = (currentLevelXP / 100) * 100;

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'Maestro': return 'bg-yellow-500';
      case 'Virtuoso': return 'bg-purple-500';
      case 'Adept': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl text-white mb-2">Welcome Back!</h1>
            <p className="text-gray-400">Continue your musical journey</p>
          </div>
          <Badge className={`${getRankColor(profile?.rank || 'Novice')} text-white px-4 py-2`}>
            {profile?.rank || 'Novice'}
          </Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* XP Card */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Total XP</CardTitle>
              <Star className="w-5 h-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white mb-2">{profile?.xp || 0}</div>
              <p className="text-xs text-gray-500">
                {currentLevelXP}/{100} to Level {(profile?.level || 1) + 1}
              </p>
              <Progress value={progressPercent} className="mt-2 h-2" />
            </CardContent>
          </Card>

          {/* Level Card */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Level</CardTitle>
              <TrendingUp className="w-5 h-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{profile?.level || 1}</div>
              <p className="text-xs text-gray-500">Keep learning to level up!</p>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Streak</CardTitle>
              <Flame className="w-5 h-5 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{profile?.streak || 0}</div>
              <p className="text-xs text-gray-500">days in a row</p>
            </CardContent>
          </Card>

          {/* Rank Card */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Instruments</CardTitle>
              <Music className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{profile?.instruments?.length || 0}</div>
              <p className="text-xs text-gray-500">in your arsenal</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Continue Learning */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-500" />
                Continue Learning
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lessons.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No lessons available yet</p>
              ) : (
                lessons.map((lesson) => (
                  <div 
                    key={lesson.id}
                    className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    onClick={() => onNavigate('learning')}
                  >
                    <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white text-sm truncate">{lesson.title}</h4>
                      <p className="text-gray-400 text-xs capitalize">{lesson.instrument} • {lesson.difficulty}</p>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-500 text-sm">
                      <Star className="w-4 h-4" />
                      {lesson.xp}
                    </div>
                  </div>
                ))
              )}
              <Button 
                onClick={() => onNavigate('learning')}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                View All Lessons
              </Button>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={() => onNavigate('leaderboard')}
                variant="outline"
                className="w-full justify-start bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
              >
                <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
                View Leaderboard
              </Button>
              <Button 
                onClick={() => onNavigate('network')}
                variant="outline"
                className="w-full justify-start bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
              >
                <Users className="w-5 h-5 mr-2 text-blue-500" />
                Connect with Musicians
              </Button>
              <Button 
                onClick={() => onNavigate('profile')}
                variant="outline"
                className="w-full justify-start bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
              >
                <Music className="w-5 h-5 mr-2 text-purple-500" />
                Complete Your Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Motivational Banner */}
        <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-800/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl text-white mb-1">Keep Up the Great Work!</h3>
                <p className="text-purple-200 text-sm">
                  You're {100 - currentLevelXP} XP away from leveling up. Complete a lesson to earn more!
                </p>
              </div>
              <Button 
                onClick={() => onNavigate('learning')}
                className="bg-white text-purple-900 hover:bg-gray-100 hidden sm:block"
              >
                Start Learning
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
