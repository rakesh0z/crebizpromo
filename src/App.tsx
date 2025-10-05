import { useState, useEffect } from 'react';
import { supabase } from './utils/supabase/client';
import { AuthPage } from './components/AuthPage';
import { OnboardingPage } from './components/OnboardingPage';
import { DashboardPage } from './components/DashboardPage';
import { ProfilePage } from './components/ProfilePage';
import { MessagesPage } from './components/MessagesPage';
import { Toaster } from './components/ui/sonner';
import { apiRequest } from './utils/api';
import Footer from './components/Footer';

type Page = 'auth' | 'onboarding' | 'dashboard' | 'profile' | 'messages';

interface AppState {
  page: Page;
  profileUserId?: string;
  chatUserId?: string;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>({ page: 'auth' });
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark mode

  useEffect(() => {
    checkAuth();
    // Apply dark mode class
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        localStorage.setItem('access_token', session.access_token);
        localStorage.setItem('user_id', session.user.id);
        
        // Check if profile is complete
        const { profile } = await apiRequest('/me');
        
        if (profile.profileComplete) {
          setAppState({ page: 'dashboard' });
        } else {
          setAppState({ page: 'onboarding' });
        }
      } else {
        setAppState({ page: 'auth' });
      }
    } catch (err) {
      console.error('Auth check error:', err);
      setAppState({ page: 'auth' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = async () => {
    try {
      // Check if profile is complete after successful auth
      const { profile } = await apiRequest('/me');
      
      if (profile.profileComplete) {
        setAppState({ page: 'dashboard' });
      } else {
        setAppState({ page: 'onboarding' });
      }
    } catch (err) {
      console.error('Error checking profile:', err);
      // Default to onboarding if there's an error
      setAppState({ page: 'onboarding' });
    }
  };

  const handleOnboardingComplete = () => {
    setAppState({ page: 'dashboard' });
  };

  const handleBackToAuth = () => {
    setAppState({ page: 'auth' });
  };

  const handleViewProfile = (userId: string) => {
    setAppState({ page: 'profile', profileUserId: userId });
  };

  const handleViewMessages = () => {
    setAppState({ page: 'messages' });
  };

  const handleStartChat = (userId: string) => {
    setAppState({ page: 'messages', chatUserId: userId });
  };

  const handleBackToDashboard = () => {
    setAppState({ page: 'dashboard' });
  };

  if (isLoading) {
    return (
      <div className="size-full flex items-center justify-center bg-gray-900 relative overflow-hidden">
        {/* Animated blurred background shapes */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Loading CreatorConnect...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="size-full">
      <Toaster position="top-right" />
      
      {appState.page === 'auth' && (
        <AuthPage onAuthSuccess={handleAuthSuccess} />
      )}
      
      {appState.page === 'onboarding' && (
        <OnboardingPage 
          onComplete={handleOnboardingComplete}
          onBack={handleBackToAuth}
        />
      )}
      
      {appState.page === 'dashboard' && (
        <DashboardPage 
          onViewProfile={handleViewProfile}
          onViewMessages={handleViewMessages}
          onStartChat={handleStartChat}
        />
      )}
      
      {appState.page === 'profile' && appState.profileUserId && (
        <ProfilePage 
          userId={appState.profileUserId}
          onBack={handleBackToDashboard}
          onStartChat={handleStartChat}
        />
      )}
      
      {appState.page === 'messages' && (
        <MessagesPage 
          onBack={handleBackToDashboard}
          initialChatUserId={appState.chatUserId}
        />
      )}

      {/* Dark mode toggle button */}

      <Footer />

      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl border border-white/20 dark:border-gray-700 rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-gray-700/50 transition shadow-lg z-50"
        aria-label="Toggle dark mode"
      >
        {isDarkMode ? (
          <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>
    </div>
  );
}
