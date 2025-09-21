import React, { useState, useEffect } from 'react';
import { Trophy, Zap, TrendingUp } from 'lucide-react';
import GameCard from './components/GameCard';
import HypeGauge from './components/HypeGauge';
import TeamSentimentBar from './components/TeamSentimentBar';
import SocialFeedPreview from './components/SocialFeedPreview';
import { generateMockData } from './utils/mockData';

function App() {
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [gameData, setGameData] = useState([]);
  const [socialPosts, setSocialPosts] = useState([]);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    // Initialize mock data
    const { games, posts } = generateMockData();
    setGameData(games);
    setSocialPosts(posts);

    // Simulate real-time updates
    const interval = setInterval(() => {
      const { games: newGames, posts: newPosts } = generateMockData();
      setGameData(newGames);
      setSocialPosts(newPosts);
    }, 15000); // Update every 15 seconds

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
              {isLive && (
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
            
            {filteredGames.length > 0 ? (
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
                <h3 className="text-lg font-semibold text-text-primary mb-2">No Live Games</h3>
                <p className="text-text-secondary">Check back during NFL game times</p>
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
              <HypeGauge 
                games={filteredGames} 
                variant="live" 
              />
            </div>

            {/* Social Feed Preview */}
            <div>
              <h2 className="text-heading mb-4">Recent Reactions</h2>
              <SocialFeedPreview 
                posts={filteredPosts.slice(0, 5)} 
                variant="singlePost" 
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;