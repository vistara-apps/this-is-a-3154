import React from 'react';
import { Heart, MessageCircle, Repeat2, Clock } from 'lucide-react';

const SocialFeedPreview = ({ posts, variant = 'singlePost' }) => {
  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = Math.floor((now - new Date(timestamp)) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const getSentimentColor = (score) => {
    if (score > 0.2) return 'text-positive';
    if (score < -0.2) return 'text-negative';
    return 'text-neutral';
  };

  const getSentimentIcon = (score) => {
    if (score > 0.2) return '😍';
    if (score > 0.1) return '😊';
    if (score < -0.2) return '😞';
    if (score < -0.1) return '😐';
    return '🤔';
  };

  if (!posts || posts.length === 0) {
    return (
      <div className="bg-surface rounded-xl p-6 text-center">
        <div className="w-12 h-12 bg-neutral/20 rounded-full flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-6 h-6 text-neutral" />
        </div>
        <p className="text-caption text-text-secondary">No recent posts</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post, index) => (
        <div key={post.postId || index} className="bg-surface rounded-lg p-4 shadow-card border border-surface hover:border-accent/30 transition-all duration-200">
          {/* Post header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-caption font-bold text-primary">
                  {post.userId?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <div className="font-medium text-text-primary text-caption">
                  @{post.userId || 'user'}
                </div>
                <div className="flex items-center space-x-2 text-xs text-text-secondary">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(post.timestamp)}</span>
                </div>
              </div>
            </div>
            
            {/* Sentiment indicator */}
            <div className="flex items-center space-x-1">
              <span className="text-sm">
                {getSentimentIcon(post.sentimentScore)}
              </span>
              <span className={`text-xs font-medium ${getSentimentColor(post.sentimentScore)}`}>
                {post.sentimentScore > 0 ? '+' : ''}{(post.sentimentScore * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Post content */}
          <p className="text-caption text-text-primary mb-3 leading-relaxed">
            {post.text}
          </p>

          {/* Post stats */}
          <div className="flex items-center space-x-4 text-xs text-text-secondary">
            <div className="flex items-center space-x-1">
              <Heart className="w-3 h-3" />
              <span>{post.likes || Math.floor(Math.random() * 100) + 1}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MessageCircle className="w-3 h-3" />
              <span>{post.replies || Math.floor(Math.random() * 20) + 1}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Repeat2 className="w-3 h-3" />
              <span>{post.retweets || Math.floor(Math.random() * 50) + 1}</span>
            </div>
            {post.teamMentioned && (
              <div className="ml-auto">
                <span className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs font-medium">
                  #{post.teamMentioned}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SocialFeedPreview;