import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { apiRequest } from '../utils/api';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../utils/supabase/client';
import { ArrowLeft } from 'lucide-react';

interface OnboardingPageProps {
  onComplete: () => void;
  onBack?: () => void;
}

export function OnboardingPage({ onComplete, onBack }: OnboardingPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [accountType, setAccountType] = useState<'creator' | 'business'>('creator');

  useEffect(() => {
    // Fetch current user to determine account type
    const fetchUser = async () => {
      try {
        const { profile } = await apiRequest('/me');
        setAccountType(profile.accountType);
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };
    fetchUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    
    const profileData: any = {
      profileComplete: true,
    };

    if (accountType === 'creator') {
      profileData.niche = formData.get('niche') as string;
      profileData.followers = parseInt(formData.get('followers') as string) || 0;
      profileData.pricing = formData.get('pricing') as string;
      profileData.instagram = formData.get('instagram') as string;
      profileData.telegram = formData.get('telegram') as string;
      profileData.bio = formData.get('bio') as string;
    } else {
      profileData.productType = formData.get('productType') as string;
      profileData.budget = parseInt(formData.get('budget') as string) || 0;
      profileData.campaignDetails = formData.get('campaignDetails') as string;
      profileData.website = formData.get('website') as string;
    }

    try {
      await apiRequest('/profile', {
        method: 'POST',
        body: JSON.stringify(profileData),
      });
      toast.success('Profile completed! Welcome to CreatorConnect.');
      onComplete();
    } catch (err: any) {
      console.error('Error updating profile:', err);
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_id');
      toast.success('Signed out successfully');
      if (onBack) {
        onBack();
      }
    } catch (err) {
      console.error('Sign out error:', err);
      toast.error('Failed to sign out');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated blurred background shapes */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Back/Sign Out button */}
      <Button 
        variant="ghost" 
        onClick={handleSignOut}
        className="fixed top-6 left-6 z-50 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
      
      <Card className="w-full max-w-2xl backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 border-white/20">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Complete Your Profile
          </CardTitle>
          <CardDescription className="dark:text-gray-400">
            {accountType === 'creator' 
              ? 'Tell businesses about your reach and expertise'
              : 'Tell creators about your brand and campaign needs'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {accountType === 'creator' ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="niche">Niche/Category</Label>
                  <Input
                    id="niche"
                    name="niche"
                    placeholder="e.g., Tech, Fashion, Food, Gaming"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="followers">Follower Count</Label>
                  <Input
                    id="followers"
                    name="followers"
                    type="number"
                    placeholder="e.g., 5000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pricing">Pricing (₹ per post/collaboration)</Label>
                  <Input
                    id="pricing"
                    name="pricing"
                    placeholder="e.g., ₹5,000 - ₹15,000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram Handle</Label>
                  <Input
                    id="instagram"
                    name="instagram"
                    placeholder="@yourhandle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="telegram">Telegram Handle</Label>
                  <Input
                    id="telegram"
                    name="telegram"
                    placeholder="@yourhandle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    placeholder="Tell businesses about yourself and your content..."
                    rows={4}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="productType">Product/Service Type</Label>
                  <Input
                    id="productType"
                    name="productType"
                    placeholder="e.g., SaaS, E-commerce, Cosmetics"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budget">Campaign Budget (₹)</Label>
                  <Input
                    id="budget"
                    name="budget"
                    type="number"
                    placeholder="e.g., 50000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="campaignDetails">Campaign Details</Label>
                  <Textarea
                    id="campaignDetails"
                    name="campaignDetails"
                    placeholder="Describe your campaign goals and what you're looking for..."
                    rows={4}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    name="website"
                    type="url"
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Complete Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
