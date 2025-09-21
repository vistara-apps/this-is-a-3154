// Simple test script to verify NFL API integration
import nflApi from '../services/nflApi.js';

export const testNFLApi = async () => {
  console.log('🏈 Testing NFL API Integration...');
  
  try {
    // Test connection status
    const status = nflApi.getConnectionStatus();
    console.log('📊 Connection Status:', status);
    
    // Test scoreboard fetch
    console.log('📡 Fetching NFL Scoreboard...');
    const scoreboardResult = await nflApi.getScoreboard();
    
    if (scoreboardResult.error) {
      console.warn('⚠️ API Error:', scoreboardResult.error);
      console.log('📋 Using fallback data with', scoreboardResult.games?.length || 0, 'games');
    } else {
      console.log('✅ Successfully fetched', scoreboardResult.games?.length || 0, 'games');
      console.log('📅 Last Updated:', scoreboardResult.lastUpdated);
      console.log('🔴 Live Status:', scoreboardResult.isLive);
      console.log('🏷️ Data Source:', scoreboardResult.source);
      
      // Log first game details if available
      if (scoreboardResult.games && scoreboardResult.games.length > 0) {
        const firstGame = scoreboardResult.games[0];
        console.log('🏟️ Sample Game:', {
          id: firstGame.gameId,
          teams: `${firstGame.team1.teamAbbreviation} vs ${firstGame.team2.teamAbbreviation}`,
          score: `${firstGame.team1.score} - ${firstGame.team2.score}`,
          status: firstGame.status,
          quarter: firstGame.quarter,
          isLive: firstGame.isLive,
          venue: firstGame.venue
        });
      }
    }
    
    // Test teams fetch
    console.log('📡 Fetching NFL Teams...');
    const teamsResult = await nflApi.getTeams();
    
    if (teamsResult.error) {
      console.warn('⚠️ Teams API Error:', teamsResult.error);
    } else {
      console.log('✅ Successfully fetched', teamsResult.teams?.length || 0, 'teams');
    }
    
    console.log('🎉 API Integration Test Complete!');
    return { success: true, scoreboardResult, teamsResult };
    
  } catch (error) {
    console.error('❌ API Integration Test Failed:', error);
    return { success: false, error: error.message };
  }
};

// Auto-run test if this file is imported
if (typeof window !== 'undefined') {
  // Add test function to window for browser console testing
  window.testNFLApi = testNFLApi;
  console.log('🔧 NFL API test function available as window.testNFLApi()');
}