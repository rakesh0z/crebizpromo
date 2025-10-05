import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { apiRequest } from '../utils/api';
import { ArrowLeft, Instagram, Send, Globe, MessageCircle, Edit, X, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Profile {
  id: string;
  name: string;
  email: string;
  accountType: 'creator' | 'business';
  niche?: string;
  followers?: number;
  pricing?: string;
  instagram?: string;
  telegram?: string;
  bio?: string;
  productType?: string;
  budget?: number;
  campaignDetails?: string;
  website?: string;
}

interface ProfilePageProps {
  userId: string;
  onBack: () => void;
  onStartChat: (userId: string) => void;
}

export function ProfilePage({ userId, onBack, onStartChat }: ProfilePageProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchCurrentUser();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const { profile: profileData } = await apiRequest(`/profile/${userId}`);
      setProfile(profileData);
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const { profile: currentUserData } = await apiRequest('/me');
      setCurrentUser(currentUserData);
    } catch (err) {
      console.error('Error fetching current user:', err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);

    const formData = new FormData(e.currentTarget);
    
    const profileData: any = {
      profileComplete: true,
    };

    if (profile?.accountType === 'creator') {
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
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      await fetchProfile();
    } catch (err: any) {
      console.error('Error updating profile:', err);
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-300">Profile not found</p>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;
  const isCreator = profile.accountType === 'creator';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
      {/* Animated blurred background shapes */}
      <div className="absolute inset-0 -z-10 opacity-40">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6">
        <Card className="backdrop-blur-xl bg-white/90 dark:bg-gray-800/90 border-white/20 dark:border-gray-700">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">{profile.name}</CardTitle>
                <p className="text-gray-600 dark:text-gray-400">{profile.email}</p>
                {!isEditing && (profile.niche || profile.productType) && (
                  <div className="mt-3">
                    <Badge variant="secondary" className="text-base px-4 py-1">
                      {profile.niche || profile.productType}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {isOwnProfile && !isEditing && (
                  <Button onClick={() => setIsEditing(true)} variant="outline">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
                {isOwnProfile && isEditing && (
                  <Button onClick={() => setIsEditing(false)} variant="outline">
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                )}
                {!isOwnProfile && (
                  <Button onClick={() => onStartChat(profile.id)}>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {isEditing ? (
              <form onSubmit={handleEditSubmit} className="space-y-4">
                {isCreator ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="niche">Niche/Category</Label>
                      <Input
                        id="niche"
                        name="niche"
                        placeholder="e.g., Tech, Fashion, Food, Gaming"
                        defaultValue={profile.niche || ''}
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
                        defaultValue={profile.followers || ''}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pricing">Pricing (₹ per post/collaboration)</Label>
                      <Input
                        id="pricing"
                        name="pricing"
                        placeholder="e.g., ₹5,000 - ₹15,000"
                        defaultValue={profile.pricing || ''}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instagram">Instagram Handle</Label>
                      <Input
                        id="instagram"
                        name="instagram"
                        placeholder="@yourhandle"
                        defaultValue={profile.instagram || ''}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="telegram">Telegram Handle</Label>
                      <Input
                        id="telegram"
                        name="telegram"
                        placeholder="@yourhandle"
                        defaultValue={profile.telegram || ''}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        name="bio"
                        placeholder="Tell businesses about yourself and your content..."
                        rows={4}
                        defaultValue={profile.bio || ''}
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
                        defaultValue={profile.productType || ''}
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
                        defaultValue={profile.budget || ''}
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
                        defaultValue={profile.campaignDetails || ''}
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
                        defaultValue={profile.website || ''}
                      />
                    </div>
                  </>
                )}
                <div className="flex gap-3 pt-2">
                  <Button type="submit" className="flex-1" disabled={isSaving}>
                    <Check className="w-4 h-4 mr-2" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                {isCreator ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-1">Followers</h3>
                        <p className="text-2xl dark:text-gray-100">{profile.followers?.toLocaleString()}</p>
                      </div>
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pricing</h3>
                        <p className="text-2xl dark:text-gray-100">{profile.pricing}</p>
                      </div>
                    </div>

                    {profile.bio && (
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Bio</h3>
                        <p className="text-gray-800 dark:text-gray-200">{profile.bio}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      {profile.instagram && (
                        <a 
                          href={`https://instagram.com/${profile.instagram.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                          <Instagram className="w-5 h-5" />
                          {profile.instagram}
                        </a>
                      )}
                      {profile.telegram && (
                        <a 
                          href={`https://t.me/${profile.telegram.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                          <Send className="w-5 h-5" />
                          {profile.telegram}
                        </a>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-1">Product Type</h3>
                        <p className="text-xl dark:text-gray-100">{profile.productType}</p>
                      </div>
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-1">Campaign Budget</h3>
                        <p className="text-2xl dark:text-gray-100">₹{profile.budget?.toLocaleString()}</p>
                      </div>
                    </div>

                    {profile.campaignDetails && (
                      <div>
                        <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Campaign Details</h3>
                        <p className="text-gray-800 dark:text-gray-200">{profile.campaignDetails}</p>
                      </div>
                    )}

                    {profile.website && (
                      <div>
                        <a 
                          href={profile.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 border dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                          <Globe className="w-5 h-5" />
                          {profile.website}
                        </a>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
