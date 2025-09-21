import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const HypeGauge = ({ games, variant = 'live' }) => {
  // Calculate overall hype from all games
  const calculateOverallHype = () => {
    if (!games || games.length === 0) return { percentage: 0, trend: 'neutral' };
    
    const totalHype = games.reduce((sum, game) => {
      const team1Hype = game.team1.positiveSentimentPercentage || 0;
      const team2Hype = game.team2.positiveSentimentPercentage || 0;
      return sum + team1Hype + team2Hype;
    }, 0);
    
    const avgHype = totalHype / (games.length * 2);
    
    let trend = 'neutral';
    if (avgHype > 70) trend = 'positive';
    else if (avgHype < 40) trend = 'negative';
    
    return { percentage: Math.round(avgHype), trend };
  };

  const { percentage, trend } = calculateOverallHype();

  const getCircleProps = () => {
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;
    
    return { radius, circumference, strokeDasharray, strokeDashoffset };
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'positive':
        return <TrendingUp className="w-5 h-5 text-positive" />;
      case 'negative':
        return <TrendingDown className="w-5 h-5 text-negative" />;
      default:
        return <Minus className="w-5 h-5 text-neutral" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'positive':
        return 'text-positive';
      case 'negative':
        return 'text-negative';
      default:
        return 'text-neutral';
    }
  };

  const getStrokeColor = () => {
    switch (trend) {
      case 'positive':
        return '#4ade80'; // positive color
      case 'negative':
        return '#f87171'; // negative color
      default:
        return '#60a5fa'; // neutral color
    }
  };

  const { radius, strokeDasharray, strokeDashoffset } = getCircleProps();

  if (variant === 'historical') {
    return (
      <div className="bg-surface rounded-xl p-6 shadow-card">
        <div className="text-center">
          <div className="text-caption text-text-secondary mb-2">Historical Average</div>
          <div className="text-2xl font-bold text-text-primary">{percentage}%</div>
          <div className="flex items-center justify-center mt-2">
            {getTrendIcon()}
            <span className={`ml-1 text-caption ${getTrendColor()}`}>
              {trend.charAt(0).toUpperCase() + trend.slice(1)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-xl p-6 shadow-card">
      <div className="text-center">
        {/* Main Gauge */}
        <div className="relative inline-block mb-4">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-bg"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke={getStrokeColor()}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-text-primary">{percentage}%</div>
            <div className="text-caption text-text-secondary">HYPE</div>
          </div>
        </div>

        {/* Trend indicator */}
        <div className="flex items-center justify-center space-x-2">
          {getTrendIcon()}
          <span className={`text-caption font-medium ${getTrendColor()}`}>
            {trend === 'positive' ? 'Rising' : trend === 'negative' ? 'Falling' : 'Stable'}
          </span>
        </div>

        {/* Live indicator */}
        {variant === 'live' && (
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-positive rounded-full animate-pulse"></div>
            <span className="text-caption text-positive">Live Updates</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default HypeGauge;