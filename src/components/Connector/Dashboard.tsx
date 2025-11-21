import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Calendar, Users, CheckCircle, Clock, Music, Plus } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  status: string;
}

interface Booking {
  id: string;
  eventId: string;
  musicianId: string;
  status: string;
  createdAt: string;
}

export const ConnectorDashboard: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { session } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    if (!session?.access_token) return;

    try {
      const [eventsRes, bookingsRes] = await Promise.all([
        fetch(getServerUrl('/events'), {
          headers: getAuthHeader(session.access_token)
        }),
        fetch(getServerUrl('/bookings'), {
          headers: getAuthHeader(session.access_token)
        })
      ]);

      const eventsData = await eventsRes.json();
      const bookingsData = await bookingsRes.json();

      setEvents(eventsData.events || []);
      setBookings(bookingsData.bookings || []);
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
          <Calendar className="w-12 h-12 text-purple-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const activeEvents = events.filter(e => e.status === 'open').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl text-white mb-2">Event Organizer Dashboard</h1>
            <p className="text-gray-400">Manage your events and find talented musicians</p>
          </div>
          <Button 
            onClick={() => onNavigate('events')}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Active Events</CardTitle>
              <Calendar className="w-5 h-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{activeEvents}</div>
              <p className="text-xs text-gray-500">Events in progress</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Pending Bookings</CardTitle>
              <Clock className="w-5 h-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{pendingBookings}</div>
              <p className="text-xs text-gray-500">Awaiting your response</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-gray-400">Total Events</CardTitle>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-white">{events.length}</div>
              <p className="text-xs text-gray-500">All time</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Events */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              Recent Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No events created yet</p>
                <Button 
                  onClick={() => onNavigate('events')}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Create Your First Event
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {events.slice(0, 5).map((event) => (
                  <div 
                    key={event.id}
                    className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="text-white mb-1">{event.title}</h4>
                      <p className="text-sm text-gray-400">
                        {new Date(event.date).toLocaleDateString()} • {event.location}
                      </p>
                    </div>
                    <Badge 
                      className={
                        event.status === 'open' 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gray-500 text-white'
                      }
                    >
                      {event.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-purple-800/50 cursor-pointer hover:border-purple-600 transition-all"
                onClick={() => onNavigate('discover')}>
            <CardContent className="p-6">
              <Users className="w-12 h-12 text-purple-400 mb-4" />
              <h3 className="text-xl text-white mb-2">Discover Artists</h3>
              <p className="text-purple-200 text-sm">
                Browse talented musicians for your events
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 border-blue-800/50 cursor-pointer hover:border-blue-600 transition-all"
                onClick={() => onNavigate('bookings')}>
            <CardContent className="p-6">
              <Music className="w-12 h-12 text-blue-400 mb-4" />
              <h3 className="text-xl text-white mb-2">Manage Bookings</h3>
              <p className="text-blue-200 text-sm">
                Review and respond to booking requests
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
