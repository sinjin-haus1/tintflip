'use client';

import { Box, Typography, IconButton, Avatar, Menu, MenuItem, Tooltip, Divider } from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tintflip_token');
      localStorage.removeItem('tintflip_user');
    }
    router.push('/(auth)/login');
  };

  const handleSettings = () => {
    handleMenuClose();
    router.push('/(dashboard)/settings');
  };

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        py: 2,
        backgroundColor: '#141414',
        borderBottom: '1px solid #2a2a2a',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton
          onClick={onMenuClick}
          sx={{ color: '#9CA3AF', '&:hover': { color: '#F59E0B' } }}
        >
          <MenuIcon />
        </IconButton>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#000' }}>
              TF
            </Typography>
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
            TintFlip
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title="Notifications">
          <IconButton sx={{ color: '#9CA3AF', '&:hover': { color: '#F59E0B' } }}>
            <NotificationsIcon />
          </IconButton>
        </Tooltip>
        <IconButton
          onClick={handleMenuOpen}
          sx={{
            ml: 1,
            '&:hover': { backgroundColor: '#2a2a2a' },
          }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              backgroundColor: '#F59E0B',
              color: '#000',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            JD
          </Avatar>
        </IconButton>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            backgroundColor: '#141414',
            border: '1px solid #2a2a2a',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            John Doe
          </Typography>
          <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
            john@example.com
          </Typography>
        </Box>
        <Divider sx={{ borderColor: '#2a2a2a' }} />
        <MenuItem onClick={handleSettings} sx={{ gap: 1.5 }}>
          <SettingsIcon sx={{ fontSize: 20 }} />
          Settings
        </MenuItem>
        <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: '#EF4444' }}>
          <LogoutIcon sx={{ fontSize: 20 }} />
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
}