'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  LinearProgress,
} from '@mui/material';
import {
  AutoAwesome as AutoAwesomeIcon,
  VideoLibrary as VideoLibraryIcon,
  Visibility as VisibilityIcon,
  TrendingUp as TrendingUpIcon,
  Add as AddIcon,
  TikTok as TikTokIcon,
  Instagram as InstagramIcon,
  YouTube as YouTubeIcon,
} from '@mui/icons-material';
import Link from 'next/link';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: string;
}

function StatCard({ title, value, icon, trend, color = '#F59E0B' }: StatCardProps) {
  return (
    <Card sx={{ height: '100%', backgroundColor: '#141414', border: '1px solid #2a2a2a' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              backgroundColor: `${color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Chip
              size="small"
              label={trend}
              sx={{
                backgroundColor: '#10B98120',
                color: '#10B981',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            />
          )}
        </Box>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="body2" sx={{ color: '#9CA3AF' }}>
          {title}
        </Typography>
      </CardContent>
    </Card>
  );
}

const platforms = [
  { name: 'TikTok', icon: <TikTokIcon sx={{ color: '#fff' }} />, connected: true, username: '@tintking' },
  { name: 'Instagram', icon: <InstagramIcon sx={{ color: '#E1306C' }} />, connected: true, username: 'tintking_official' },
  { name: 'YouTube', icon: <YouTubeIcon sx={{ color: '#FF0000' }} />, connected: false },
];

const recentActivity = [
  { id: 1, text: 'Video generated for 2024 Tesla Model 3', time: '2 hours ago', type: 'video' },
  { id: 2, text: 'TikTok video posted successfully', time: '5 hours ago', type: 'post' },
  { id: 3, text: 'New tint: 2023 BMW M4 Carbon', time: '1 day ago', type: 'tint' },
  { id: 4, text: 'Instagram Reel published', time: '2 days ago', type: 'post' },
];

export default function DashboardPage() {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Dashboard
          </Typography>
          <Typography variant="body1" sx={{ color: '#9CA3AF' }}>
            Welcome back! Here's your tinting performance overview.
          </Typography>
        </Box>
        <Button
          component={Link}
          href="/(dashboard)/upload"
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ px: 3 }}
        >
          New Video
        </Button>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Tints"
            value={127}
            icon={<AutoAwesomeIcon sx={{ color: '#F59E0B' }} />}
            trend="+12%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Videos Generated"
            value={342}
            icon={<VideoLibraryIcon sx={{ color: '#F59E0B' }} />}
            trend="+8%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Views"
            value="125.4K"
            icon={<VisibilityIcon sx={{ color: '#F59E0B' }} />}
            trend="+24%"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Activity */}
        <Grid item xs={12} md={7}>
          <Card sx={{ backgroundColor: '#141414', border: '1px solid #2a2a2a', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Recent Activity
              </Typography>
              <List sx={{ p: 0 }}>
                {recentActivity.map((activity) => (
                  <ListItem
                    key={activity.id}
                    sx={{
                      px: 0,
                      borderBottom: '1px solid #2a2a2a',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          backgroundColor: '#F59E0B20',
                        }}
                      >
                        {activity.type === 'video' && <VideoLibraryIcon sx={{ color: '#F59E0B', fontSize: 20 }} />}
                        {activity.type === 'post' && <TrendingUpIcon sx={{ color: '#10B981', fontSize: 20 }} />}
                        {activity.type === 'tint' && <AutoAwesomeIcon sx={{ color: '#F59E0B', fontSize: 20 }} />}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={activity.text}
                      secondary={activity.time}
                      primaryTypographyProps={{ fontWeight: 500 }}
                      secondaryTypographyProps={{ color: '#9CA3AF' }}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Connected Platforms */}
        <Grid item xs={12} md={5}>
          <Card sx={{ backgroundColor: '#141414', border: '1px solid #2a2a2a', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Connected Platforms
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {platforms.map((platform) => (
                  <Box
                    key={platform.name}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: '#1a1a1a',
                      border: '1px solid #2a2a2a',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 1,
                          backgroundColor: '#0a0a0a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {platform.icon}
                      </Box>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {platform.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                          {platform.connected ? platform.username : 'Not connected'}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      size="small"
                      label={platform.connected ? 'Connected' : 'Connect'}
                      color={platform.connected ? 'success' : 'default'}
                      sx={{
                        fontWeight: 600,
                        ...(platform.connected ? { backgroundColor: '#10B98120', color: '#10B981' } : {}),
                      }}
                    />
                  </Box>
                ))}
              </Box>

              {/* Plan Usage */}
              <Box sx={{ mt: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Monthly Usage
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#9CA3AF' }}>
                    127 / 200 videos
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={63.5}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#2a2a2a',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#F59E0B',
                      borderRadius: 4,
                    },
                  }}
                />
                <Typography variant="caption" sx={{ color: '#9CA3AF', mt: 1, display: 'block' }}>
                  Pro Plan • Resets in 14 days
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}