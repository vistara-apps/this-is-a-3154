import React from 'react';
import { Clock, Users } from 'lucide-react';
import TeamSentimentBar from './TeamSentimentBar';

const GameCard = ({ game, variant = 'detailed' }) => {
  const { team1, team2, quarter, timeInQuarter, recentTouchdowns } = game;
  
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getQuarterDisplay = (q) => {
    if (q <= 4) return `Q${q}`;
    return 'OT';
  };

  if (variant === 'compact') {
    return (
      <div className="bg-surface rounded-lg p-4 shadow-card border border-surface">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-lg font-bold text-text-primary">{team1.teamAbbreviation}</div>
              <div className="text-2xl font-bold text-primary">{team1.score}</div>
            </div>
            <div className="text-text-secondary">vs</div>
            <div className="text-center">
              <div className="text-lg font-bold text-text-primary">{team2.teamAbbreviation}</div>
              <div className="text-2xl font-bold text-primary">{team2.score}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-caption text-text-secondary">{getQuarterDisplay(quarter)}</div>
            <div className="text-caption text-accent">{formatTime(timeInQuarter)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-xl p-6 shadow-card border border-surface hover:border-accent/30 transition-all duration-200">
      {/* Game Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-accent" />
            <span className="text-caption text-accent font-medium">
              {getQuarterDisplay(quarter)} - {formatTime(timeInQuarter)}
            </span>
          </div>
          <div className="w-2 h-2 bg-positive rounded-full animate-pulse"></div>
        </div>
        <div className="flex items-center space-x-2 text-caption text-text-secondary">
          <Users className="w-4 h-4" />
          <span>Live</span>
        </div>
      </div>

      {/* Teams and Scores */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="text-center">
          <div className="text-xl font-bold text-text-primary mb-1">{team1.teamName}</div>
          <div className="text-caption text-text-secondary mb-2">{team1.teamAbbreviation}</div>
          <div className="text-4xl font-bold text-primary">{team1.score}</div>
        </div>
        
        <div className="text-center">
          <div className="text-xl font-bold text-text-primary mb-1">{team2.teamName}</div>
          <div className="text-caption text-text-secondary mb-2">{team2.teamAbbreviation}</div>
          <div className="text-4xl font-bold text-primary">{team2.score}</div>
        </div>
      </div>

      {/* Sentiment Bars */}
      <div className="space-y-3 mb-6">
        <TeamSentimentBar 
          team={team1} 
          variant={team1.isHighlighted ? 'highlighted' : 'default'} 
        />
        <TeamSentimentBar 
          team={team2} 
          variant={team2.isHighlighted ? 'highlighted' : 'default'} 
        />
      </div>

      {/* Recent Touchdowns */}
      {recentTouchdowns && recentTouchdowns.length > 0 && (
        <div>
          <h4 className="text-caption text-text-secondary mb-2">Recent Touchdowns</h4>
          <div className="space-y-2">
            {recentTouchdowns.slice(0, 2).map((td, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-bg rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-positive rounded-full"></div>
                  <span className="text-caption text-text-primary">{td.scoringTeam}</span>
                  <span className="text-caption text-text-secondary">
                    {getQuarterDisplay(td.quarter)} {formatTime(td.timeInQuarter)}
                  </span>
                </div>
                <div className="text-caption font-medium text-positive">
                  {td.hypePercentage}% hype
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GameCard;