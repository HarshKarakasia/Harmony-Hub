import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { User, Music, Mail, Award, Star, TrendingUp, Guitar, Drum, Music2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export const ProfilePage: React.FC = () => {
  const { user, session } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: '',
    instruments: [] as string[],
    pitch: '',
  });

  const availableInstruments = ['Guitar', 'Piano', 'Drums', 'Violin', 'Bass', 'Saxophone', 'Vocals'];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    if (!session?.access_token) return;

    try {
      const response = await fetch(getServerUrl('/user/profile'), {
        headers: getAuthHeader(session.access_token)
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.roleProfile);
        setFormData({
          name: data.user?.name || '',
          bio: data.roleProfile?.bio || '',
          instruments: data.roleProfile?.instruments || [],
          pitch: data.roleProfile?.pitch || '',
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSave = async () => {
    if (!session?.access_token) return;
    setLoading(true);

    try {
      // Update user profile
      await fetch(getServerUrl('/user/profile'), {
        method: 'PUT',
        headers: getAuthHeader(session.access_token),
        body: JSON.stringify({ name: formData.name })
      });

      // Update musician profile
      if (user?.role === 'musician') {
        await fetch(getServerUrl('/musician/profile'), {
          method: 'PUT',
          headers: getAuthHeader(session.access_token),
          body: JSON.stringify({
            bio: formData.bio,
            instruments: formData.instruments,
            pitch: formData.pitch
          })
        });
      }

      toast.success('Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleInstrument = (instrument: string) => {
    setFormData(prev => ({
      ...prev,
      instruments: prev.instruments.includes(instrument)
        ? prev.instruments.filter(i => i !== instrument)
        : [...prev.instruments, instrument]
    }));
  };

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
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Profile Header */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <Avatar className="w-24 h-24 border-4 border-purple-500">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="bg-purple-600 text-white text-3xl">
                  {user?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl text-white mb-2">{user?.name}</h1>
                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                  <Badge className="bg-purple-600 text-white capitalize">
                    {user?.role}
                  </Badge>
                  {profile?.rank && (
                    <Badge className={`${getRankColor(profile.rank)} text-white`}>
                      {profile.rank}
                    </Badge>
                  )}
                </div>
              </div>

              <Button 
                onClick={() => editing ? handleSave() : setEditing(true)}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {loading ? 'Saving...' : editing ? 'Save Profile' : 'Edit Profile'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Musician Stats */}
        {user?.role === 'musician' && profile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-gray-400">Total XP</CardTitle>
                <Star className="w-5 h-5 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-white">{profile.xp || 0}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-gray-400">Level</CardTitle>
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-white">{profile.level || 1}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-gray-400">Instruments</CardTitle>
                <Music className="w-5 h-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-white">{profile.instruments?.length || 0}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Profile Details */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5 text-purple-500" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-300">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                disabled={!editing}
                className="bg-slate-800 border-slate-700 text-white disabled:opacity-50"
              />
            </div>

            {/* Email (readonly) */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">Email</Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-slate-800 border-slate-700 text-white opacity-50"
              />
            </div>

            {user?.role === 'musician' && (
              <>
                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    disabled={!editing}
                    placeholder="Tell us about your musical journey..."
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-50 min-h-[100px]"
                  />
                </div>

                {/* Instruments */}
                <div className="space-y-2">
                  <Label className="text-gray-300">Instruments</Label>
                  <div className="flex flex-wrap gap-2">
                    {availableInstruments.map((instrument) => (
                      <button
                        key={instrument}
                        type="button"
                        disabled={!editing}
                        onClick={() => toggleInstrument(instrument)}
                        className={`px-4 py-2 rounded-lg border-2 transition-all disabled:opacity-50 ${
                          formData.instruments.includes(instrument)
                            ? 'border-purple-500 bg-purple-500/20 text-white'
                            : 'border-slate-700 bg-slate-800 text-gray-300 hover:border-slate-600'
                        }`}
                      >
                        {instrument}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pitch */}
                <div className="space-y-2">
                  <Label htmlFor="pitch" className="text-gray-300">Your Pitch</Label>
                  <Textarea
                    id="pitch"
                    value={formData.pitch}
                    onChange={(e) => setFormData(prev => ({ ...prev, pitch: e.target.value }))}
                    disabled={!editing}
                    placeholder="Describe your musical style and what makes you unique..."
                    className="bg-slate-800 border-slate-700 text-white disabled:opacity-50 min-h-[100px]"
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {editing && (
          <div className="flex gap-3">
            <Button 
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button 
              onClick={() => {
                setEditing(false);
                fetchProfile();
              }}
              variant="outline"
              className="flex-1 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
