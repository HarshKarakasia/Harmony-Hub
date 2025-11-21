import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Music, Github } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { getServerUrl, getAuthHeader } from '../../utils/supabase/client';

interface LoginPageProps {
  onSwitchToSignup: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signInWithOAuth } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signIn(email, password);
      toast.success('Welcome back!');
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.message?.includes('Invalid login credentials')) {
        toast.error('Invalid email or password. Please check your credentials or sign up for a new account.');
      } else {
        toast.error(error.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'musician' | 'connector') => {
    const demoAccounts = {
      musician: { email: 'demo.musician@harmonyhub.com', password: 'Demo1234!' },
      connector: { email: 'demo.connector@harmonyhub.com', password: 'Demo1234!' }
    };
    
    setLoading(true);
    console.log(`[Demo Login] Attempting to login as demo ${role}...`);
    try {
      const account = demoAccounts[role];
      await signIn(account.email, account.password);
      console.log(`[Demo Login] Successfully logged in as demo ${role}`);
      toast.success(`Welcome to the demo ${role} account!`);
    } catch (error: any) {
      console.error('[Demo Login] Login failed:', error);
      
      // If demo account doesn't exist, try to create it
      if (error.message?.includes('Invalid login credentials')) {
        toast.info('Demo accounts not found. Creating them now...', {
          description: 'This will only take a moment'
        });
        
        try {
          const createResponse = await fetch(getServerUrl('/create-demo-accounts'), {
            method: 'POST',
            headers: getAuthHeader()
          });
          
          const createData = await createResponse.json();
          console.log('Demo account creation:', createData);
          
          if (createResponse.ok && createData.success) {
            toast.success('Demo accounts created! Logging you in...');
            
            // Try to login again
            setTimeout(async () => {
              try {
                await signIn(account.email, account.password);
                toast.success(`Welcome to the demo ${role} account!`);
              } catch (retryError) {
                toast.error('Please refresh the page and try again');
              }
            }, 1000);
          } else {
            toast.error('Failed to create demo accounts. Please refresh the page.');
          }
        } catch (createError) {
          console.error('Error creating demo accounts:', createError);
          toast.error('Failed to create demo accounts', {
            description: 'Please refresh the page and try again'
          });
        }
      } else {
        toast.error('Unable to sign in to demo account', {
          description: error.message || 'Please try again'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'github') => {
    try {
      await signInWithOAuth(provider);
      toast.info('Redirecting to ' + provider + '...');
    } catch (error: any) {
      toast.error(error.message || 'OAuth login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Music className="w-12 h-12 text-purple-500" />
            <h1 className="text-4xl text-white">Harmony Hub</h1>
          </div>
          <p className="text-gray-400">Welcome back to your musical journey</p>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Sign In</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm text-blue-300 text-center mb-2">
                <strong>👋 First time here?</strong>
              </p>
              <p className="text-xs text-gray-400 text-center">
                Try a demo account below or{' '}
                <button onClick={onSwitchToSignup} className="underline text-purple-400 hover:text-purple-300">
                  create your own account
                </button>
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-purple-600 hover:bg-purple-700"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-slate-900/50 text-gray-400">Or continue with</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthLogin('google')}
                  className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthLogin('github')}
                  className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-white"
                >
                  <Github className="w-5 h-5 mr-2" />
                  GitHub
                </Button>
              </div>

              <p className="text-sm text-gray-400 mt-4 text-center">
                Note: OAuth requires configuration in Supabase dashboard
              </p>
            </div>

            <div className="mt-6">
              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-slate-900/50 text-gray-400">Try Demo Accounts</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin('musician')}
                  disabled={loading}
                  className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-white flex flex-col h-auto py-3"
                >
                  <span className="text-lg mb-1">🎸</span>
                  <span className="text-sm">Demo Musician</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleDemoLogin('connector')}
                  disabled={loading}
                  className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-white flex flex-col h-auto py-3"
                >
                  <span className="text-lg mb-1">🎪</span>
                  <span className="text-sm">Demo Organizer</span>
                </Button>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Click to instantly log in and explore the platform
              </p>
              <p className="text-xs text-gray-600 text-center mt-2">
                Demo not working? <button onClick={() => window.location.reload()} className="underline hover:text-gray-400">Refresh the page</button>
              </p>
            </div>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={onSwitchToSignup}
                className="text-purple-400 hover:text-purple-300 text-sm"
              >
                Don't have an account? Sign up
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
