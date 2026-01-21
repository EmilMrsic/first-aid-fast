'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { VideoSuggestion } from '@/types';
import { Play, ExternalLink, Clock, User } from 'lucide-react';

interface VideoCardProps {
  video: VideoSuggestion;
  className?: string;
}

export function VideoCard({ video, className }: VideoCardProps) {
  const [showEmbed, setShowEmbed] = useState(false);

  // Extract video ID from YouTube URL if present
  const getYouTubeId = (url: string): string | null => {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    );
    return match ? match[1] : null;
  };

  const videoId = getYouTubeId(video.url);

  // Generate YouTube search URL if no direct URL
  const searchUrl = video.url || `https://www.youtube.com/results?search_query=${encodeURIComponent(video.title + ' first aid')}`;

  // Generate thumbnail URL
  const thumbnailUrl = video.thumbnail || (videoId
    ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
    : null);

  const handlePlayClick = () => {
    if (videoId) {
      setShowEmbed(true);
    } else {
      window.open(searchUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden',
        'bg-card border border-border',
        'transition-all duration-200',
        'hover:shadow-lg hover:border-primary/30',
        className
      )}
    >
      {/* Video Preview / Embed */}
      <div className="relative aspect-video bg-muted">
        {showEmbed && videoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <>
            {/* Thumbnail */}
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={video.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                <Play className="w-16 h-16 text-primary/40" />
              </div>
            )}

            {/* Play Button Overlay */}
            <button
              onClick={handlePlayClick}
              className={cn(
                'absolute inset-0 w-full h-full',
                'flex items-center justify-center',
                'bg-black/30 hover:bg-black/40',
                'transition-colors duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset'
              )}
              aria-label={`Play: ${video.title}`}
            >
              <div
                className={cn(
                  'w-16 h-16 rounded-full',
                  'bg-white/90 hover:bg-white',
                  'flex items-center justify-center',
                  'transition-transform duration-200',
                  'hover:scale-110',
                  'shadow-lg'
                )}
              >
                <Play className="w-8 h-8 text-primary ml-1" fill="currentColor" />
              </div>
            </button>

            {/* Duration Badge */}
            {video.duration && (
              <div
                className={cn(
                  'absolute bottom-2 right-2',
                  'px-2 py-1 rounded',
                  'bg-black/80 text-white',
                  'text-sm font-medium',
                  'flex items-center gap-1'
                )}
              >
                <Clock className="w-3 h-3" />
                {video.duration}
              </div>
            )}
          </>
        )}
      </div>

      {/* Video Info */}
      <div className="p-4 space-y-2">
        <h4 className="font-semibold text-lg leading-tight line-clamp-2">
          {video.title}
        </h4>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {video.channel && (
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span className="truncate max-w-[150px]">{video.channel}</span>
            </div>
          )}

          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex items-center gap-1',
              'text-primary hover:text-primary/80',
              'transition-colors duration-200'
            )}
          >
            <span>Open</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Relevance Indicator */}
        {video.relevance_score > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${Math.round(video.relevance_score * 100)}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {Math.round(video.relevance_score * 100)}% relevant
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
