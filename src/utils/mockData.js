// Mock data generator for NFL touchdown sentiment tracking

const NFL_TEAMS = [
  { name: 'Kansas City Chiefs', abbreviation: 'KC' },
  { name: 'Buffalo Bills', abbreviation: 'BUF' },
  { name: 'Philadelphia Eagles', abbreviation: 'PHI' },
  { name: 'San Francisco 49ers', abbreviation: 'SF' },
  { name: 'Dallas Cowboys', abbreviation: 'DAL' },
  { name: 'Miami Dolphins', abbreviation: 'MIA' },
  { name: 'Baltimore Ravens', abbreviation: 'BAL' },
  { name: 'Cincinnati Bengals', abbreviation: 'CIN' },
];

const POSITIVE_PHRASES = [
  "TOUCHDOWN! What an incredible play!",
  "That was absolutely amazing! #NFL",
  "Can't believe what I just witnessed! 🔥",
  "This team is on fire! Let's go!",
  "Best touchdown of the season so far!",
  "The crowd is going wild! 🏈",
  "Pure magic on the field!",
  "What a way to score! Incredible!",
];

const NEGATIVE_PHRASES = [
  "That defense was terrible...",
  "How did they let that happen?",
  "This is painful to watch",
  "Defense needs to step up",
  "Not the best play calling",
  "Could have been better",
  "Disappointing drive",
  "Expected more from this team",
];

const NEUTRAL_PHRASES = [
  "6 points on the board",
  "That's a touchdown for the books",
  "Standard play execution",
  "Another score in the game",
  "Points added to the total",
  "Routine touchdown play",
  "Game continues to develop",
  "Score updated on the board",
];

const generateRandomSentiment = () => {
  const random = Math.random();
  if (random < 0.5) {
    // 50% positive
    return {
      type: 'positive',
      score: 0.3 + Math.random() * 0.7, // 0.3 to 1.0
      percentage: 60 + Math.random() * 35, // 60% to 95%
    };
  } else if (random < 0.8) {
    // 30% neutral
    return {
      type: 'neutral',
      score: -0.1 + Math.random() * 0.2, // -0.1 to 0.1
      percentage: 40 + Math.random() * 20, // 40% to 60%
    };
  } else {
    // 20% negative
    return {
      type: 'negative',
      score: -0.8 + Math.random() * 0.5, // -0.8 to -0.3
      percentage: 10 + Math.random() * 30, // 10% to 40%
    };
  }
};

const generateMockPost = (teamAbbreviation) => {
  const sentiment = generateRandomSentiment();
  let text;
  
  switch (sentiment.type) {
    case 'positive':
      text = POSITIVE_PHRASES[Math.floor(Math.random() * POSITIVE_PHRASES.length)];
      break;
    case 'negative':
      text = NEGATIVE_PHRASES[Math.floor(Math.random() * NEGATIVE_PHRASES.length)];
      break;
    default:
      text = NEUTRAL_PHRASES[Math.floor(Math.random() * NEUTRAL_PHRASES.length)];
  }

  // Add team mention to some posts
  if (Math.random() < 0.7) {
    text += ` #${teamAbbreviation}`;
  }

  return {
    postId: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: `user_${Math.random().toString(36).substr(2, 8)}`,
    text,
    timestamp: new Date(Date.now() - Math.random() * 300000), // Within last 5 minutes
    sentimentScore: sentiment.score,
    teamMentioned: teamAbbreviation,
    likes: Math.floor(Math.random() * 200) + 10,
    replies: Math.floor(Math.random() * 50) + 1,
    retweets: Math.floor(Math.random() * 100) + 5,
  };
};

const generateMockTouchdown = (gameId, teamAbbreviation) => {
  const sentiment = generateRandomSentiment();
  return {
    touchdownId: `td_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    gameId,
    scoringTeam: teamAbbreviation,
    quarter: Math.floor(Math.random() * 4) + 1,
    timeInQuarter: Math.floor(Math.random() * 900), // 0-15 minutes in seconds
    hypePercentage: Math.round(sentiment.percentage),
    postsCount: Math.floor(Math.random() * 50) + 10,
    positiveSentimentCount: Math.floor(Math.random() * 30) + 5,
    negativeSentimentCount: Math.floor(Math.random() * 10) + 1,
    neutralSentimentCount: Math.floor(Math.random() * 15) + 3,
  };
};

export const generateMockData = () => {
  // Generate 2-3 live games
  const numGames = Math.floor(Math.random() * 2) + 2;
  const games = [];
  const posts = [];

  for (let i = 0; i < numGames; i++) {
    // Select two random teams
    const shuffledTeams = [...NFL_TEAMS].sort(() => Math.random() - 0.5);
    const team1Data = shuffledTeams[0];
    const team2Data = shuffledTeams[1];

    const gameId = `game_${Date.now()}_${i}`;
    
    // Generate team stats with sentiment
    const team1Sentiment = generateRandomSentiment();
    const team2Sentiment = generateRandomSentiment();
    
    const team1 = {
      teamId: `team_${team1Data.abbreviation}`,
      teamName: team1Data.name,
      teamAbbreviation: team1Data.abbreviation,
      score: Math.floor(Math.random() * 28) + 7, // 7-35 points
      positiveSentimentPercentage: Math.round(team1Sentiment.percentage),
      negativeSentimentPercentage: Math.round(Math.random() * 20) + 5, // 5-25%
      isHighlighted: Math.random() < 0.3, // 30% chance to be highlighted
    };

    const team2 = {
      teamId: `team_${team2Data.abbreviation}`,
      teamName: team2Data.name,
      teamAbbreviation: team2Data.abbreviation,
      score: Math.floor(Math.random() * 28) + 7, // 7-35 points
      positiveSentimentPercentage: Math.round(team2Sentiment.percentage),
      negativeSentimentPercentage: Math.round(Math.random() * 20) + 5, // 5-25%
      isHighlighted: Math.random() < 0.3, // 30% chance to be highlighted
    };

    // Generate recent touchdowns
    const numTouchdowns = Math.floor(Math.random() * 3) + 1;
    const recentTouchdowns = [];
    
    for (let j = 0; j < numTouchdowns; j++) {
      const scoringTeam = Math.random() < 0.5 ? team1.teamAbbreviation : team2.teamAbbreviation;
      recentTouchdowns.push(generateMockTouchdown(gameId, scoringTeam));
    }

    const game = {
      gameId,
      team1,
      team2,
      quarter: Math.floor(Math.random() * 4) + 1,
      timeInQuarter: Math.floor(Math.random() * 900), // 0-15 minutes in seconds
      startTime: new Date(Date.now() - Math.random() * 7200000), // Started within last 2 hours
      recentTouchdowns,
    };

    games.push(game);

    // Generate posts for both teams
    const postsPerTeam = Math.floor(Math.random() * 5) + 3; // 3-7 posts per team
    
    for (let k = 0; k < postsPerTeam; k++) {
      posts.push(generateMockPost(team1.teamAbbreviation));
      posts.push(generateMockPost(team2.teamAbbreviation));
    }
  }

  // Sort posts by timestamp (newest first)
  posts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return { games, posts };
};

// Generate sample historical data
export const generateHistoricalData = (days = 7) => {
  const historicalGames = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const gameDate = new Date(startDate);
    gameDate.setDate(gameDate.getDate() + i);
    
    const numGames = Math.floor(Math.random() * 3) + 1; // 1-3 games per day
    
    for (let j = 0; j < numGames; j++) {
      const shuffledTeams = [...NFL_TEAMS].sort(() => Math.random() - 0.5);
      const team1Data = shuffledTeams[0];
      const team2Data = shuffledTeams[1];

      historicalGames.push({
        gameId: `hist_${gameDate.getTime()}_${j}`,
        date: gameDate,
        team1: team1Data.abbreviation,
        team2: team2Data.abbreviation,
        avgHypePercentage: Math.round(50 + Math.random() * 40), // 50-90%
        totalPosts: Math.floor(Math.random() * 1000) + 200, // 200-1200 posts
      });
    }
  }

  return historicalGames;
};