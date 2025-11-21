import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Play, CheckCircle, Lock, Star, Guitar, Music2, 
  Drum, Award, Target, TrendingUp
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';

interface Lesson {
  id: string;
  title: string;
  instrument: string;
  difficulty: string;
  xp: number;
  description: string;
  category: string;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  instrument: string;
  xp: number;
  badge: string;
}

interface Progress {
  lessonId: string;
  completed: boolean;
}

export const LearningCenter: React.FC = () => {
  const { session } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [completingLesson, setCompletingLesson] = useState(false);

  useEffect(() => {
    fetchLearningData();
  }, []);

  const fetchLearningData = async () => {
    if (!session?.access_token) return;

    try {
      const [lessonsRes, challengesRes, progressRes] = await Promise.all([
        fetch(getServerUrl('/lessons'), {
          headers: getAuthHeader(session.access_token)
        }),
        fetch(getServerUrl('/challenges'), {
          headers: getAuthHeader(session.access_token)
        }),
        fetch(getServerUrl('/progress'), {
          headers: getAuthHeader(session.access_token)
        })
      ]);

      const lessonsData = await lessonsRes.json();
      const challengesData = await challengesRes.json();
      const progressData = await progressRes.json();

      setLessons(lessonsData.lessons || []);
      setChallenges(challengesData.challenges || []);
      setProgress(progressData.progress || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching learning data:', error);
      toast.error('Failed to load learning center');
      setLoading(false);
    }
  };

  const completeLesson = async (lessonId: string) => {
    if (!session?.access_token) return;
    setCompletingLesson(true);

    try {
      const response = await fetch(getServerUrl(`/lessons/${lessonId}/complete`), {
        method: 'POST',
        headers: getAuthHeader(session.access_token)
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(`Lesson completed! +${data.xpEarned} XP earned!`, {
          description: `Level ${data.newLevel} • ${data.rank}`
        });
        setSelectedLesson(null);
        fetchLearningData();
      } else {
        toast.error('Failed to complete lesson');
      }
    } catch (error) {
      console.error('Error completing lesson:', error);
      toast.error('Failed to complete lesson');
    } finally {
      setCompletingLesson(false);
    }
  };

  const completeChallenge = async (challengeId: string) => {
    if (!session?.access_token) return;

    try {
      const response = await fetch(getServerUrl(`/challenges/${challengeId}/complete`), {
        method: 'POST',
        headers: getAuthHeader(session.access_token)
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(`Challenge completed! +${data.xpEarned} XP earned!`, {
          description: data.badge ? `Badge unlocked: ${data.badge}` : undefined
        });
        setSelectedChallenge(null);
        fetchLearningData();
      } else {
        toast.error('Failed to complete challenge');
      }
    } catch (error) {
      console.error('Error completing challenge:', error);
      toast.error('Failed to complete challenge');
    }
  };

  const isLessonCompleted = (lessonId: string) => {
    return progress.some(p => p.lessonId === lessonId && p.completed);
  };

  const getInstrumentIcon = (instrument: string) => {
    switch (instrument.toLowerCase()) {
      case 'guitar': return <Guitar className="w-5 h-5" />;
      case 'drums': return <Drum className="w-5 h-5" />;
      case 'piano': return <Music2 className="w-5 h-5" />;
      default: return <Music2 className="w-5 h-5" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="text-center">
          <Music2 className="w-12 h-12 text-purple-500 animate-pulse mx-auto mb-4" />
          <p className="text-gray-400">Loading learning center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl text-white mb-2">Learning Center</h1>
          <p className="text-gray-400">Master your craft through structured lessons and challenges</p>
        </div>

        <Tabs defaultValue="lessons" className="space-y-6">
          <TabsList className="bg-slate-900 border border-slate-800">
            <TabsTrigger value="lessons" className="data-[state=active]:bg-purple-600">
              Lessons
            </TabsTrigger>
            <TabsTrigger value="challenges" className="data-[state=active]:bg-purple-600">
              Challenges
            </TabsTrigger>
            <TabsTrigger value="skill-tree" className="data-[state=active]:bg-purple-600">
              Skill Tree
            </TabsTrigger>
          </TabsList>

          {/* Lessons Tab */}
          <TabsContent value="lessons" className="space-y-4">
            {lessons.length === 0 ? (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="p-12 text-center">
                  <Music2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No lessons available yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lessons.map((lesson) => {
                  const completed = isLessonCompleted(lesson.id);
                  return (
                    <Card 
                      key={lesson.id}
                      className="bg-slate-900/50 border-slate-800 hover:border-purple-600 transition-all cursor-pointer group"
                      onClick={() => setSelectedLesson(lesson)}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                            {getInstrumentIcon(lesson.instrument)}
                          </div>
                          {completed ? (
                            <CheckCircle className="w-6 h-6 text-green-500" />
                          ) : (
                            <Play className="w-6 h-6 text-gray-400 group-hover:text-purple-400" />
                          )}
                        </div>
                        <CardTitle className="text-white text-lg">{lesson.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-400 text-sm mb-4">{lesson.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge className={`${getDifficultyColor(lesson.difficulty)} text-white capitalize`}>
                            {lesson.difficulty}
                          </Badge>
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4" />
                            <span className="text-sm">{lesson.xp} XP</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Challenges Tab */}
          <TabsContent value="challenges" className="space-y-4">
            {challenges.length === 0 ? (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="p-12 text-center">
                  <Target className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No challenges available yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {challenges.map((challenge) => (
                  <Card 
                    key={challenge.id}
                    className="bg-slate-900/50 border-slate-800 hover:border-purple-600 transition-all cursor-pointer"
                    onClick={() => setSelectedChallenge(challenge)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                          <Award className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-5 h-5" />
                          <span>{challenge.xp} XP</span>
                        </div>
                      </div>
                      <CardTitle className="text-white text-lg">{challenge.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-400 text-sm mb-3">{challenge.description}</p>
                      {challenge.badge && (
                        <Badge className="bg-yellow-500 text-black">
                          Badge: {challenge.badge}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Skill Tree Tab */}
          <TabsContent value="skill-tree">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardContent className="p-12">
                <div className="text-center">
                  <TrendingUp className="w-16 h-16 text-purple-500 mx-auto mb-4" />
                  <h3 className="text-xl text-white mb-2">Skill Tree Coming Soon</h3>
                  <p className="text-gray-400">
                    Visual skill tree with branching paths will be available soon!
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Lesson Detail Dialog */}
      <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedLesson?.title}</DialogTitle>
            <DialogDescription className="text-gray-400">
              Learn and complete this lesson to earn XP
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge className={`${getDifficultyColor(selectedLesson?.difficulty || '')} text-white capitalize`}>
                {selectedLesson?.difficulty}
              </Badge>
              <Badge className="bg-purple-600 text-white capitalize">
                {selectedLesson?.instrument}
              </Badge>
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="w-4 h-4" />
                <span>{selectedLesson?.xp} XP</span>
              </div>
            </div>

            <p className="text-gray-300">{selectedLesson?.description}</p>

            <div className="bg-slate-800 rounded-lg p-8 text-center">
              <Play className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <p className="text-gray-400">Video player would be embedded here</p>
            </div>

            <Button 
              onClick={() => selectedLesson && completeLesson(selectedLesson.id)}
              disabled={completingLesson || isLessonCompleted(selectedLesson?.id || '')}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {completingLesson ? 'Completing...' : 
               isLessonCompleted(selectedLesson?.id || '') ? 'Completed ✓' : 
               'Complete Lesson & Claim XP'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Challenge Detail Dialog */}
      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl">{selectedChallenge?.title}</DialogTitle>
            <DialogDescription className="text-gray-400">
              Complete this challenge to earn XP and unlock badges
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              <span className="text-yellow-500">{selectedChallenge?.xp} XP Reward</span>
            </div>

            <p className="text-gray-300">{selectedChallenge?.description}</p>

            {selectedChallenge?.badge && (
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Badge Reward</p>
                <p className="text-yellow-500 capitalize">{selectedChallenge.badge}</p>
              </div>
            )}

            <Button 
              onClick={() => selectedChallenge && completeChallenge(selectedChallenge.id)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              Complete Challenge
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
