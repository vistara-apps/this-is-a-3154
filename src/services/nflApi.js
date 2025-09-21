// NFL API service for fetching real-time game data
// Using ESPN's publicly available API endpoints

const ESPN_API_BASE = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl';

// Cache to store API responses and reduce requests
const cache = {
  scoreboard: { data: null, timestamp: 0 },
  teams: { data: null, timestamp: 0 },
};

const CACHE_DURATION = 30000; // 30 seconds cache

class NFLApiService {
  constructor() {
    // Handle both browser and Node.js environments
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => { this.isOnline = true; });
      window.addEventListener('offline', () => { this.isOnline = false; });
    }
  }

  // Check if cached data is still valid
  isCacheValid(cacheKey) {
    const cached = cache[cacheKey];
    return cached.data && (Date.now() - cached.timestamp) < CACHE_DURATION;
  }

  // Generic fetch with error handling and caching
  async fetchWithCache(endpoint, cacheKey) {
    // Return cached data if valid
    if (this.isCacheValid(cacheKey)) {
      return cache[cacheKey].data;
    }

    // If offline, return cached data even if expired
    if (!this.isOnline && cache[cacheKey].data) {
      console.warn('Offline: Using cached data');
      return cache[cacheKey].data;
    }

    try {
      const response = await fetch(`${ESPN_API_BASE}${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Cache the response
      cache[cacheKey] = {
        data,
        timestamp: Date.now()
      };

      return data;
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      
      // Return cached data if available, otherwise throw error
      if (cache[cacheKey].data) {
        console.warn('Using cached data due to fetch error');
        return cache[cacheKey].data;
      }
      
      throw error;
    }
  }

  // Get current NFL scoreboard (live and recent games)
  async getScoreboard() {
    try {
      const data = await this.fetchWithCache('/scoreboard', 'scoreboard');
      return this.transformScoreboardData(data);
    } catch (error) {
      console.error('Failed to fetch NFL scoreboard:', error);
      return { games: [], error: error.message };
    }
  }

  // Get all NFL teams
  async getTeams() {
    try {
      const data = await this.fetchWithCache('/teams', 'teams');
      return this.transformTeamsData(data);
    } catch (error) {
      console.error('Failed to fetch NFL teams:', error);
      return { teams: [], error: error.message };
    }
  }

  // Transform ESPN scoreboard data to match our app's format
  transformScoreboardData(espnData) {
    if (!espnData?.events) {
      return { games: [], error: 'No games data available' };
    }

    const games = espnData.events.map(event => {
      const competition = event.competitions?.[0];
      if (!competition) return null;

      const competitors = competition.competitors || [];
      const team1Data = competitors.find(c => c.homeAway === 'home') || competitors[0];
      const team2Data = competitors.find(c => c.homeAway === 'away') || competitors[1];

      if (!team1Data || !team2Data) return null;

      // Extract game status and time
      const status = competition.status;
      const isLive = status?.type?.name === 'STATUS_IN_PROGRESS';
      const quarter = status?.period || 1;
      const clock = status?.displayClock || '15:00';
      
      // Convert clock to seconds for consistency with our format
      const timeInQuarter = this.convertClockToSeconds(clock);

      // Generate sentiment data (since ESPN doesn't provide this, we'll simulate based on score differential)
      const score1 = parseInt(team1Data.score || '0');
      const score2 = parseInt(team2Data.score || '0');
      const scoreDiff = Math.abs(score1 - score2);
      
      // Higher score differential = higher sentiment for winning team, lower for losing team
      const baseSentiment = Math.min(85, 60 + scoreDiff * 2);
      const team1Sentiment = score1 >= score2 ? baseSentiment : Math.max(30, 70 - scoreDiff * 2);
      const team2Sentiment = score2 >= score1 ? baseSentiment : Math.max(30, 70 - scoreDiff * 2);

      const team1 = {
        teamId: team1Data.team?.id || `team_${team1Data.team?.abbreviation}`,
        teamName: team1Data.team?.displayName || team1Data.team?.name || 'Unknown',
        teamAbbreviation: team1Data.team?.abbreviation || 'UNK',
        score: score1,
        positiveSentimentPercentage: Math.round(team1Sentiment),
        negativeSentimentPercentage: Math.round(Math.random() * 20) + 5,
        isHighlighted: isLive && (score1 > score2),
        logo: team1Data.team?.logo
      };

      const team2 = {
        teamId: team2Data.team?.id || `team_${team2Data.team?.abbreviation}`,
        teamName: team2Data.team?.displayName || team2Data.team?.name || 'Unknown',
        teamAbbreviation: team2Data.team?.abbreviation || 'UNK',
        score: score2,
        positiveSentimentPercentage: Math.round(team2Sentiment),
        negativeSentimentPercentage: Math.round(Math.random() * 20) + 5,
        isHighlighted: isLive && (score2 > score1),
        logo: team2Data.team?.logo
      };

      // Generate mock touchdowns based on scores
      const recentTouchdowns = this.generateTouchdownsFromScore(event.id, team1, team2, quarter);

      return {
        gameId: event.id,
        team1,
        team2,
        quarter,
        timeInQuarter,
        startTime: new Date(event.date),
        status: status?.type?.description || 'Unknown',
        isLive,
        venue: competition.venue?.fullName,
        recentTouchdowns,
        source: 'ESPN'
      };
    }).filter(game => game !== null);

    return { 
      games, 
      lastUpdated: new Date(),
      source: 'ESPN Sports API',
      isLive: games.some(g => g.isLive)
    };
  }

  // Transform ESPN teams data
  transformTeamsData(espnData) {
    if (!espnData?.sports?.[0]?.leagues?.[0]?.teams) {
      return { teams: [], error: 'No teams data available' };
    }

    const teams = espnData.sports[0].leagues[0].teams.map(teamData => {
      const team = teamData.team;
      return {
        id: team.id,
        name: team.displayName,
        abbreviation: team.abbreviation,
        location: team.location,
        color: team.color,
        alternateColor: team.alternateColor,
        logo: team.logos?.[0]?.href,
        conference: team.groups?.shortDisplayName || 'Unknown'
      };
    });

    return { teams, source: 'ESPN' };
  }

  // Convert ESPN clock format to seconds
  convertClockToSeconds(clock) {
    if (!clock || clock === '--:--') return 0;
    
    const [minutes, seconds] = clock.split(':').map(n => parseInt(n) || 0);
    return (minutes * 60) + seconds;
  }

  // Generate mock touchdowns based on current scores
  generateTouchdownsFromScore(gameId, team1, team2, quarter) {
    const touchdowns = [];
    const totalScore = team1.score + team2.score;
    const numTouchdowns = Math.min(Math.floor(totalScore / 7), 4); // Estimate touchdowns from total score

    for (let i = 0; i < numTouchdowns; i++) {
      const scoringTeam = Math.random() < 0.5 ? team1.teamAbbreviation : team2.teamAbbreviation;
      const tdQuarter = Math.floor(Math.random() * quarter) + 1;
      const sentiment = scoringTeam === team1.teamAbbreviation ? team1.positiveSentimentPercentage : team2.positiveSentimentPercentage;
      
      touchdowns.push({
        touchdownId: `td_${gameId}_${i}`,
        gameId,
        scoringTeam,
        quarter: tdQuarter,
        timeInQuarter: Math.floor(Math.random() * 900),
        hypePercentage: Math.round(sentiment),
        postsCount: Math.floor(Math.random() * 50) + 10,
        positiveSentimentCount: Math.floor(Math.random() * 30) + 5,
        negativeSentimentCount: Math.floor(Math.random() * 10) + 1,
        neutralSentimentCount: Math.floor(Math.random() * 15) + 3,
      });
    }

    return touchdowns.sort((a, b) => b.quarter - a.quarter);
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isOnline: this.isOnline,
      lastUpdate: Math.max(cache.scoreboard.timestamp, cache.teams.timestamp),
      cacheStatus: {
        scoreboard: this.isCacheValid('scoreboard'),
        teams: this.isCacheValid('teams')
      }
    };
  }
}

// Export singleton instance
export const nflApi = new NFLApiService();
export default nflApi;