import React, { useState, useEffect } from 'react';
import { Trophy, Zap, TrendingUp } from 'lucide-react';
import GameCard from './components/GameCard';
import HypeGauge from './components/HypeGauge';
import TeamSentimentBar from './components/TeamSentimentBar';
import SocialFeedPreview from './components/SocialFeedPreview';
import DataSourceBadge from './components/DataSourceBadge';
import nflApi from './services/nflApi';
import { generateMockData } from './utils/mockData';
import { testNFLApi } from './utils/testApi';

function App() {
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [gameData, setGameData] = useState([]);
  const [socialPosts, setSocialPosts] = useState([]);
  const [isLive, setIsLive] = useState(true);
  const [dataSource, setDataSource] = useState({
    source: 'Loading...',
    lastUpdated: null,
    isOnline: true,
    error: null
  });
  const [isLoading, setIsLoading] = useState(true);

  // Function to fetch real NFL data
  const fetchNFLData = async () => {
    try {
      setIsLoading(true);
      
      // Get connection status
      const connectionStatus = nflApi.getConnectionStatus();
      
      // Fetch real NFL data
      const scoreboardResult = await nflApi.getScoreboard();
      
      if (scoreboardResult.error) {
        console.warn('API Error, falling back to mock data:', scoreboardResult.error);
        // Fallback to mock data if API fails
        const { games, posts } = generateMockData();
        setGameData(games);
        setSocialPosts(posts);
        setDataSource({
          source: 'Mock Data (API Error)',
          lastUpdated: new Date(),
          isOnline: connectionStatus.isOnline,
          error: scoreboardResult.error
        });
      } else {
        // Use real API data
        setGameData(scoreboardResult.games);
        setIsLive(scoreboardResult.isLive);
        
        // Generate social posts based on real games (since we don't have real social data)
        const mockSocial = generateMockData();
        const relevantPosts = mockSocial.posts.filter(post => 
          scoreboardResult.games.some(game => 
            game.team1.teamAbbreviation === post.teamMentioned || 
            game.team2.teamAbbreviation === post.teamMentioned
          )
        );
        setSocialPosts(relevantPosts);
        
        setDataSource({
          source: scoreboardResult.source,
          lastUpdated: scoreboardResult.lastUpdated,
          isOnline: connectionStatus.isOnline,
          error: null
        });
      }
    } catch (error) {
      console.error('Failed to fetch NFL data:', error);
      
      // Fallback to mock data on error
      const { games, posts } = generateMockData();
      setGameData(games);
      setSocialPosts(posts);
      setDataSource({
        source: 'Mock Data (Fallback)',
        lastUpdated: new Date(),
        isOnline: navigator.onLine,
        error: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial data fetch
    fetchNFLData();

    // Set up real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchNFLData();
    }, 30000);

    // Make test function available in browser console
    if (typeof window !== 'undefined') {
      window.testNFLApi = testNFLApi;
      window.refreshNFLData = fetchNFLData;
    }

    return () => clearInterval(interval);
  }, []);

  const filteredGames = selectedTeam === 'all' 
    ? gameData 
    : gameData.filter(game => 
        game.team1.teamAbbreviation === selectedTeam || 
        game.team2.teamAbbreviation === selectedTeam
      );

  const filteredPosts = selectedTeam === 'all'
    ? socialPosts
    : socialPosts.filter(post => 
        post.teamMentioned === selectedTeam
      );

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      {/* Header */}
      <header className="border-b border-surface bg-surface/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-heading text-text-primary">Touchdown Hype Meter</h1>
                <p className="text-caption text-text-secondary">Real-time NFL Sentiment Tracker</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <DataSourceBadge 
                source={dataSource.source}
                lastUpdated={dataSource.lastUpdated}
                isLive={isLive && !dataSource.error}
                isOnline={dataSource.isOnline}
                error={dataSource.error}
              />
              {isLive && !dataSource.error && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-positive rounded-full animate-pulse"></div>
                  <span className="text-caption text-positive">LIVE</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Team Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTeam('all')}
              className={`px-4 py-2 rounded-lg text-caption transition-all duration-200 ${
                selectedTeam === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-surface text-text-secondary hover:bg-surface/80'
              }`}
            >
              All Teams
            </button>
            {Array.from(new Set(gameData.flatMap(game => [
              game.team1.teamAbbreviation,
              game.team2.teamAbbreviation
            ]))).map(team => (
              <button
                key={team}
                onClick={() => setSelectedTeam(team)}
                className={`px-4 py-2 rounded-lg text-caption transition-all duration-200 ${
                  selectedTeam === team
                    ? 'bg-primary text-white'
                    : 'bg-surface text-text-secondary hover:bg-surface/80'
                }`}
              >
                {team}
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Games Section */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2 mb-4">
              <Zap className="w-5 h-5 text-accent" />
              <h2 className="text-heading">Live Games</h2>
            </div>
            
{isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="bg-surface rounded-xl p-6 shadow-card border border-surface animate-pulse">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-4">
                        <div className="h-4 bg-neutral/20 rounded w-24"></div>
                        <div className="w-2 h-2 bg-neutral/20 rounded-full"></div>
                      </div>
                      <div className="h-4 bg-neutral/20 rounded w-16"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="text-center">
                        <div className="h-6 bg-neutral/20 rounded w-32 mx-auto mb-2"></div>
                        <div className="h-4 bg-neutral/20 rounded w-12 mx-auto mb-2"></div>
                        <div className="h-10 bg-neutral/20 rounded w-16 mx-auto"></div>
                      </div>
                      <div className="text-center">
                        <div className="h-6 bg-neutral/20 rounded w-32 mx-auto mb-2"></div>
                        <div className="h-4 bg-neutral/20 rounded w-12 mx-auto mb-2"></div>
                        <div className="h-10 bg-neutral/20 rounded w-16 mx-auto"></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="h-12 bg-neutral/20 rounded"></div>
                      <div className="h-12 bg-neutral/20 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredGames.length > 0 ? (
              <div className="space-y-4">
                {filteredGames.map(game => (
                  <GameCard key={game.gameId} game={game} variant="detailed" />
                ))}
              </div>
            ) : (
              <div className="bg-surface rounded-xl p-8 text-center">
                <div className="w-16 h-16 bg-neutral/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-neutral" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  {dataSource.error ? 'Unable to Load Games' : 'No Live Games'}
                </h3>
                <p className="text-text-secondary">
                  {dataSource.error 
                    ? 'Please check your connection and try again' 
                    : 'Check back during NFL game times'
                  }
                </p>
                {dataSource.error && (
                  <button 
                    onClick={fetchNFLData}
                    className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/80 transition-colors"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Hype Gauge */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-5 h-5 text-accent" />
                <h2 className="text-heading">Live Hype</h2>
              </div>
              {isLoading ? (
                <div className="bg-surface rounded-xl p-6 shadow-card animate-pulse">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-neutral/20 rounded-full mx-auto mb-4"></div>
                    <div className="h-6 bg-neutral/20 rounded w-20 mx-auto mb-2"></div>
                    <div className="h-4 bg-neutral/20 rounded w-16 mx-auto"></div>
                  </div>
                </div>
              ) : (
                <HypeGauge 
                  games={filteredGames} 
                  variant="live" 
                />
              )}
            </div>

            {/* Social Feed Preview */}
            <div>
              <h2 className="text-heading mb-4">Recent Reactions</h2>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-surface rounded-lg p-4 shadow-card border border-surface animate-pulse">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-neutral/20 rounded-full"></div>
                          <div>
                            <div className="h-4 bg-neutral/20 rounded w-16 mb-1"></div>
                            <div className="h-3 bg-neutral/20 rounded w-12"></div>
                          </div>
                        </div>
                        <div className="h-4 bg-neutral/20 rounded w-8"></div>
                      </div>
                      <div className="h-4 bg-neutral/20 rounded w-full mb-2"></div>
                      <div className="h-4 bg-neutral/20 rounded w-3/4 mb-3"></div>
                      <div className="flex items-center space-x-4">
                        <div className="h-3 bg-neutral/20 rounded w-8"></div>
                        <div className="h-3 bg-neutral/20 rounded w-8"></div>
                        <div className="h-3 bg-neutral/20 rounded w-8"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <SocialFeedPreview 
                  posts={filteredPosts.slice(0, 5)} 
                  variant="singlePost" 
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;