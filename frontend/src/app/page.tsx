'use client';

import { Button, Container, Typography, Box, Grid, Card, CardContent } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import SpeedIcon from '@mui/icons-material/Speed';
import Link from 'next/link';

export default function HomePage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #141414 50%, #0a0a0a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          {/* Logo and Title */}
          <Box sx={{ mb: 6 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                mb: 3,
              }}
            >
              <AutoAwesomeIcon sx={{ fontSize: 40, color: '#000' }} />
            </Box>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', md: '4rem' },
                fontWeight: 700,
                background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
              }}
            >
              TintFlip
            </Typography>
            <Typography
              variant="h5"
              sx={{ color: '#9CA3AF', maxWidth: 600, mx: 'auto', px: 2 }}
            >
              AI-powered video generator for window tinting professionals.
              Create stunning before/after transformations in seconds.
            </Typography>
          </Box>

          {/* CTA Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 8, flexWrap: 'wrap' }}>
            <Button
              component={Link}
              href="/(auth)/register"
              variant="contained"
              size="large"
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
            >
              Get Started Free
            </Button>
            <Button
              component={Link}
              href="/(auth)/login"
              variant="outlined"
              size="large"
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem', borderColor: '#F59E0B', color: '#F59E0B' }}
            >
              Sign In
            </Button>
          </Box>

          {/* Feature Cards */}
          <Grid container spacing={3} sx={{ maxWidth: 900, mx: 'auto' }}>
            {[
              {
                icon: <AutoAwesomeIcon sx={{ fontSize: 32, color: '#F59E0B' }} />,
                title: 'AI-Powered',
                description: 'Advanced AI generates professional-quality tinting videos automatically',
              },
              {
                icon: <VideoLibraryIcon sx={{ fontSize: 32, color: '#F59E0B' }} />,
                title: 'Multi-Platform',
                description: 'Export in perfect aspect ratios for TikTok, Instagram, and YouTube',
              },
              {
                icon: <SpeedIcon sx={{ fontSize: 32, color: '#F59E0B' }} />,
                title: 'Lightning Fast',
                description: 'Generate stunning videos in seconds, not hours',
              },
            ].map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    background: 'rgba(20, 20, 20, 0.8)',
                    border: '1px solid #2a2a2a',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: '#F59E0B',
                      transform: 'translateY(-4px)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                    <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#9CA3AF' }}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}