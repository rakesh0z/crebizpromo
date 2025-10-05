import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { apiRequest } from '../utils/api';
import { supabase } from '../utils/supabase/client';
import { Search, Users, Briefcase, MessageCircle, LogOut, User, Instagram } from 'lucide-react';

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

interface DashboardPageProps {
  onViewProfile: (userId: string) => void;
  onViewMessages: () => void;
  onStartChat: (userId: string) => void;
}

export function DashboardPage({ onViewProfile, onViewMessages, onStartChat }: DashboardPageProps) {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    niche: '',
    minFollowers: '',
    maxFollowers: '',
    minBudget: '',
    maxBudget: '',
  });

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      performSearch();
    }
  }, [currentUser]);

  const fetchCurrentUser = async () => {
    try {
      const { profile } = await apiRequest('/me');
      setCurrentUser(profile);
    } catch (err) {
      console.error('Error fetching current user:', err);
    }
  };

  const performSearch = async (customFilters?: any) => {
    if (!currentUser) return;

    setIsLoading(true);
    const searchFilters = customFilters || filters;

    try {
      const accountTypeToSearch = currentUser.accountType === 'creator' ? 'business' : 'creator';
      
      const { users } = await apiRequest('/search', {
        method: 'POST',
        body: JSON.stringify({
          accountType: accountTypeToSearch,
          niche: searchFilters.niche || undefined,
          minFollowers: searchFilters.minFollowers ? parseInt(searchFilters.minFollowers) : undefined,
          maxFollowers: searchFilters.maxFollowers ? parseInt(searchFilters.maxFollowers) : undefined,
          minBudget: searchFilters.minBudget ? parseInt(searchFilters.minBudget) : undefined,
          maxBudget: searchFilters.maxBudget ? parseInt(searchFilters.maxBudget) : undefined,
        }),
      });

      setSearchResults(users || []);
    } catch (err) {
      console.error('Error searching:', err);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    window.location.reload();
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  const isCreator = currentUser.accountType === 'creator';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
      {/* Animated blurred background shapes */}
      <div className="absolute inset-0 -z-10 opacity-40">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <div className="flex gap-0.5">
                  <Users className="w-4 h-4 text-white" />
                  <Briefcase className="w-4 h-4 text-white" />
                </div>
              </div>
              <h1 className="text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                CreatorConnect
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={onViewMessages}>
              <MessageCircle className="w-4 h-4 mr-2" />
              Messages
            </Button>
            <Button variant="outline" onClick={() => onViewProfile(currentUser.id)}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-3xl mb-2">
            Welcome, {currentUser.name}!
          </h2>
          <p className="text-gray-600">
            {isCreator 
              ? 'Find businesses looking to collaborate'
              : 'Discover creators to promote your brand'}
          </p>
        </div>

        {/* Search Filters */}
        <Card className="mb-6 backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-white/20 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Search & Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="niche">Niche/Category</Label>
                  <Input
                    id="niche"
                    placeholder="e.g., Tech, Fashion"
                    value={filters.niche}
                    onChange={(e) => setFilters({ ...filters, niche: e.target.value })}
                  />
                </div>

                {isCreator ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="minBudget">Min Budget (₹)</Label>
                      <Input
                        id="minBudget"
                        type="number"
                        placeholder="e.g., 10000"
                        value={filters.minBudget}
                        onChange={(e) => setFilters({ ...filters, minBudget: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxBudget">Max Budget (₹)</Label>
                      <Input
                        id="maxBudget"
                        type="number"
                        placeholder="e.g., 100000"
                        value={filters.maxBudget}
                        onChange={(e) => setFilters({ ...filters, maxBudget: e.target.value })}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="minFollowers">Min Followers</Label>
                      <Input
                        id="minFollowers"
                        type="number"
                        placeholder="e.g., 1000"
                        value={filters.minFollowers}
                        onChange={(e) => setFilters({ ...filters, minFollowers: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxFollowers">Max Followers</Label>
                      <Input
                        id="maxFollowers"
                        type="number"
                        placeholder="e.g., 50000"
                        value={filters.maxFollowers}
                        onChange={(e) => setFilters({ ...filters, maxFollowers: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <h3 className="text-xl">
            {isCreator ? 'Available Businesses' : 'Available Creators'} ({searchResults.length})
          </h3>
          
          {searchResults.length === 0 ? (
            <Card className="backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-white/20 dark:border-gray-700">
              <CardContent className="py-12 text-center text-gray-500 dark:text-gray-400">
                No results found. Try adjusting your filters.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((user) => (
                <Card key={user.id} className="hover:shadow-lg transition backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-white/20 dark:border-gray-700 hover:scale-105">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{user.name}</CardTitle>
                        {user.niche && (
                          <Badge variant="secondary" className="mt-2">
                            {user.niche}
                          </Badge>
                        )}
                        {user.productType && (
                          <Badge variant="secondary" className="mt-2">
                            {user.productType}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {user.accountType === 'creator' ? (
                      <>
                        <div>
                          <p className="text-sm text-gray-600">Followers</p>
                          <p>{user.followers?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Pricing</p>
                          <p>{user.pricing}</p>
                        </div>
                        {user.bio && (
                          <div>
                            <p className="text-sm text-gray-600">Bio</p>
                            <p className="text-sm line-clamp-2">{user.bio}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm text-gray-600">Budget</p>
                          <p>₹{user.budget?.toLocaleString()}</p>
                        </div>
                        {user.campaignDetails && (
                          <div>
                            <p className="text-sm text-gray-600">Campaign</p>
                            <p className="text-sm line-clamp-2">{user.campaignDetails}</p>
                          </div>
                        )}
                      </>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => onViewProfile(user.id)}
                      >
                        View Profile
                      </Button>
                      <Button 
                        className="flex-1"
                        onClick={() => onStartChat(user.id)}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Chat
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
