'use client';

import { Card, CardContent, CardMedia, Box, Typography, Chip, IconButton, Menu, MenuItem } from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import { useState } from 'react';

interface VideoCardProps {
  id: string;
  title: string;
  thumbnailUrl: string;
  platform: 'tiktok' | 'instagram' | 'youtube';
  views: number;
  createdAt: string;
  status?: 'generated' | 'posted' | 'failed';
  onClick?: () => void;
}

const platformColors = {
  tiktok: '#fff',
  instagram: '#E1306C',
  youtube: '#FF0000',
};

const platformNames = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  youtube: 'YouTube',
};

const formatViews = (views: number): string => {
  if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
  if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
  return views.toString();
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
};

export default function VideoCard({
  id,
  title,
  thumbnailUrl,
  platform,
  views,
  createdAt,
  status = 'generated',
  onClick,
}: VideoCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDownload = () => {
    handleMenuClose();
    // Trigger download logic
    console.log('Download video:', id);
  };

  const handleShare = () => {
    handleMenuClose();
    // Trigger share logic
    console.log('Share video:', id);
  };

  return (
    <Card
      onClick={onClick}
      sx={{
        backgroundColor: '#141414',
        border: '1px solid #2a2a2a',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: '#F59E0B',
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(245, 158, 11, 0.15)',
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="180"
          image={thumbnailUrl}
          alt={title}
          sx={{ backgroundColor: '#0a0a0a' }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            display: 'flex',
            gap: 0.5,
          }}
        >
          <Chip
            size="small"
            label={platformNames[platform]}
            sx={{
              backgroundColor: platformColors[platform],
              color: platform === 'tiktok' ? '#000' : '#fff',
              fontWeight: 600,
              fontSize: '0.7rem',
              height: 22,
            }}
          />
          {status === 'posted' && (
            <Chip
              size="small"
              label="Posted"
              sx={{
                backgroundColor: '#10B981',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.7rem',
                height: 22,
              }}
            />
          )}
        </Box>
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            right: 8,
            backgroundColor: 'rgba(0,0,0,0.7)',
            borderRadius: 1,
            px: 1,
            py: 0.25,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <VisibilityIcon sx={{ fontSize: 14, color: '#fff' }} />
          <Typography variant="caption" sx={{ color: '#fff', fontWeight: 500 }}>
            {formatViews(views)}
          </Typography>
        </Box>
      </Box>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
              {formatDate(createdAt)}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={handleMenuOpen}
            sx={{ color: '#9CA3AF', '&:hover': { color: '#F59E0B' } }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            backgroundColor: '#141414',
            border: '1px solid #2a2a2a',
          },
        }}
      >
        <MenuItem onClick={handleDownload} sx={{ gap: 1.5 }}>
          <DownloadIcon sx={{ fontSize: 18 }} />
          Download
        </MenuItem>
        <MenuItem onClick={handleShare} sx={{ gap: 1.5 }}>
          <ShareIcon sx={{ fontSize: 18 }} />
          Share
        </MenuItem>
      </Menu>
    </Card>
  );
}