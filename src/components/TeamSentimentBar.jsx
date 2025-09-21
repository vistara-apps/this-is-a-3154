import React from 'react';

const TeamSentimentBar = ({ team, variant = 'default' }) => {
  const { teamAbbreviation, positiveSentimentPercentage = 0, negativeSentimentPercentage = 0 } = team;
  const neutralPercentage = 100 - positiveSentimentPercentage - negativeSentimentPercentage;

  const isHighlighted = variant === 'highlighted';

  return (
    <div className={`p-3 rounded-lg transition-all duration-200 ${
      isHighlighted 
        ? 'bg-accent/10 border border-accent/30' 
        : 'bg-bg border border-transparent'
    }`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-caption font-medium ${
          isHighlighted ? 'text-accent' : 'text-text-primary'
        }`}>
          {teamAbbreviation}
        </span>
        <span className="text-caption text-text-secondary">
          {positiveSentimentPercentage}% positive
        </span>
      </div>
      
      {/* Sentiment bar */}
      <div className="w-full bg-surface rounded-full h-2 overflow-hidden">
        <div className="h-full flex">
          {/* Positive sentiment */}
          <div 
            className="bg-positive transition-all duration-1000 ease-out"
            style={{ width: `${positiveSentimentPercentage}%` }}
          />
          {/* Neutral sentiment */}
          <div 
            className="bg-neutral transition-all duration-1000 ease-out"
            style={{ width: `${neutralPercentage}%` }}
          />
          {/* Negative sentiment */}
          <div 
            className="bg-negative transition-all duration-1000 ease-out"
            style={{ width: `${negativeSentimentPercentage}%` }}
          />
        </div>
      </div>
      
      {/* Sentiment breakdown */}
      <div className="flex justify-between mt-2 text-xs text-text-secondary">
        <span className="text-positive">{positiveSentimentPercentage}%</span>
        <span className="text-neutral">{neutralPercentage}%</span>
        <span className="text-negative">{negativeSentimentPercentage}%</span>
      </div>
    </div>
  );
};

export default TeamSentimentBar;