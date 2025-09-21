import React from 'react';
import { Wifi, WifiOff, Database, Clock, AlertCircle } from 'lucide-react';

const DataSourceBadge = ({ 
  source = 'Unknown', 
  lastUpdated, 
  isLive = false, 
  isOnline = true, 
  error = null,
  className = '' 
}) => {
  const formatLastUpdated = (timestamp) => {
    if (!timestamp) return 'Never';
    
    const now = new Date();
    const diff = Math.floor((now - new Date(timestamp)) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const getStatusColor = () => {
    if (error) return 'text-negative border-negative/30 bg-negative/10';
    if (!isOnline) return 'text-warning border-warning/30 bg-warning/10';
    if (isLive) return 'text-positive border-positive/30 bg-positive/10';
    return 'text-text-secondary border-surface bg-surface/50';
  };

  const getStatusIcon = () => {
    if (error) return <AlertCircle className="w-3 h-3" />;
    if (!isOnline) return <WifiOff className="w-3 h-3" />;
    if (isLive) return <Wifi className="w-3 h-3" />;
    return <Database className="w-3 h-3" />;
  };

  const getStatusText = () => {
    if (error) return 'Error';
    if (!isOnline) return 'Offline';
    if (isLive) return 'Live';
    return 'Cached';
  };

  return (
    <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all duration-200 ${getStatusColor()} ${className}`}>
      {getStatusIcon()}
      <span>
        {getStatusText()} • {source}
      </span>
      {lastUpdated && (
        <>
          <div className="w-1 h-1 bg-current rounded-full opacity-50"></div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3 opacity-70" />
            <span className="opacity-70">{formatLastUpdated(lastUpdated)}</span>
          </div>
        </>
      )}
      {error && (
        <div className="text-xs opacity-70 max-w-32 truncate" title={error}>
          {error}
        </div>
      )}
    </div>
  );
};

export default DataSourceBadge;