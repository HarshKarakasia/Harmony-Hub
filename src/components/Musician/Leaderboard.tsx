import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Trophy, Medal, Star, TrendingUp, Crown } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar?: string;
  xp: number;
  level: number;
  rank: string;
  instruments: string[];
}

export const Leaderboard: React.FC = () => {
  const { session, user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    if (!session?.access_token) return;

    try {
      const response = await fetch(getServerUrl('/leaderboard'), {
        headers: getAuthHeader(session.access_token)
      });

      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data.leaderboard || []);
      } else {
        toast.error('Failed to load leaderboard');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (position: number) => {
    if (position === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (position === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (position === 3) return <Medal className="w-6 h-6 text-orange-600" />;
    return null;
  };

  const getRankBadgeColor = (rank: string) => {
    switch (rank) {
      case 'Maestro': return 'bg-yellow-500';
      case 'Virtuoso': return 'bg-purple-500';
      case 'Adept': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="text-center">
          <Trophy className="w-12 h-12 text-purple-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-4xl text-white mb-2">Global Leaderboard</h1>
          <p className="text-gray-400">Compete with musicians worldwide</p>
        </div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {/* 2nd Place */}
            <div className="pt-12">
              <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 text-center">
                <CardContent className="p-6">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-20 h-20 border-4 border-gray-400">
                      <AvatarImage src={leaderboard[1]?.avatar} />
                      <AvatarFallback className="bg-gray-600 text-white text-xl">
                        {leaderboard[1]?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1">
                      <Medal className="w-6 h-6 text-gray-400" />
                    </div>
                  </div>
                  <h3 className="text-white mb-1">{leaderboard[1]?.name}</h3>
                  <div className="flex items-center justify-center gap-1 text-yellow-500 text-sm mb-2">
                    <Star className="w-4 h-4" />
                    <span>{leaderboard[1]?.xp.toLocaleString()} XP</span>
                  </div>
                  <Badge className={`${getRankBadgeColor(leaderboard[1]?.rank)} text-white`}>
                    {leaderboard[1]?.rank}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* 1st Place */}
            <div>
              <Card className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border-yellow-500 text-center">
                <CardContent className="p-6">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-24 h-24 border-4 border-yellow-500">
                      <AvatarImage src={leaderboard[0]?.avatar} />
                      <AvatarFallback className="bg-yellow-600 text-white text-2xl">
                        {leaderboard[0]?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1">
                      <Crown className="w-8 h-8 text-yellow-500" />
                    </div>
                  </div>
                  <h3 className="text-white text-lg mb-1">{leaderboard[0]?.name}</h3>
                  <div className="flex items-center justify-center gap-1 text-yellow-500 mb-2">
                    <Star className="w-5 h-5" />
                    <span>{leaderboard[0]?.xp.toLocaleString()} XP</span>
                  </div>
                  <Badge className={`${getRankBadgeColor(leaderboard[0]?.rank)} text-white`}>
                    {leaderboard[0]?.rank}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* 3rd Place */}
            <div className="pt-12">
              <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 text-center">
                <CardContent className="p-6">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-20 h-20 border-4 border-orange-600">
                      <AvatarImage src={leaderboard[2]?.avatar} />
                      <AvatarFallback className="bg-orange-600 text-white text-xl">
                        {leaderboard[2]?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1">
                      <Medal className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                  <h3 className="text-white mb-1">{leaderboard[2]?.name}</h3>
                  <div className="flex items-center justify-center gap-1 text-yellow-500 text-sm mb-2">
                    <Star className="w-4 h-4" />
                    <span>{leaderboard[2]?.xp.toLocaleString()} XP</span>
                  </div>
                  <Badge className={`${getRankBadgeColor(leaderboard[2]?.rank)} text-white`}>
                    {leaderboard[2]?.rank}
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Rest of Leaderboard */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-0">
            <div className="divide-y divide-slate-800">
              {leaderboard.slice(3).map((entry, index) => {
                const position = index + 4;
                const isCurrentUser = entry.userId === user?.id;

                return (
                  <div
                    key={entry.userId}
                    className={`p-4 hover:bg-slate-800/50 transition-colors ${
                      isCurrentUser ? 'bg-purple-900/20 border-l-4 border-purple-500' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Position */}
                      <div className="w-8 text-center">
                        <span className="text-gray-400 text-lg">#{position}</span>
                      </div>

                      {/* Avatar */}
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={entry.avatar} />
                        <AvatarFallback className="bg-purple-600 text-white">
                          {entry.name?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      {/* Name & Rank */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white truncate">
                          {entry.name}
                          {isCurrentUser && (
                            <span className="ml-2 text-purple-400 text-sm">(You)</span>
                          )}
                        </h4>
                        <Badge className={`${getRankBadgeColor(entry.rank)} text-white text-xs`}>
                          {entry.rank}
                        </Badge>
                      </div>

                      {/* Level */}
                      <div className="hidden sm:flex items-center gap-2 text-gray-400">
                        <TrendingUp className="w-4 h-4" />
                        <span>Lvl {entry.level}</span>
                      </div>

                      {/* XP */}
                      <div className="flex items-center gap-2 text-yellow-500">
                        <Star className="w-5 h-5" />
                        <span className="font-mono">{entry.xp.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {leaderboard.length === 0 && (
              <div className="p-12 text-center">
                <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No leaderboard data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
