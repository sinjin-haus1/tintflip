'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Container, Typography, TextField, Button, Card, CardContent, Alert, Link as MuiLink } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simulate login - replace with actual Apollo mutation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo, accept any credentials
      if (email && password) {
        // Store fake token
        if (typeof window !== 'undefined') {
          localStorage.setItem('tintflip_token', 'demo_token');
        }
        router.push('/(dashboard)/dashboard');
      } else {
        setError('Please enter email and password');
      }
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #141414 50%, #0a0a0a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60,
              height: 60,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              mb: 2,
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 30, color: '#000' }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff' }}>
            Welcome Back
          </Typography>
          <Typography variant="body1" sx={{ color: '#9CA3AF', mt: 1 }}>
            Sign in to your TintFlip account
          </Typography>
        </Box>

        <Card sx={{ backgroundColor: '#141414', border: '1px solid #2a2a2a' }}>
          <CardContent sx={{ p: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{ mb: 3 }}
                required
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 3 }}
                required
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ py: 1.5 }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: '#9CA3AF' }}>
                Don't have an account?{' '}
                <MuiLink
                  component={Link}
                  href="/(auth)/register"
                  sx={{ color: '#F59E0B', fontWeight: 600 }}
                >
                  Sign up
                </MuiLink>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}