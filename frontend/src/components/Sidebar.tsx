'use client';

import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, IconButton, Tooltip, Typography } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  CloudUpload as UploadIcon,
  VideoLibrary as VideosIcon,
  Link as ConnectIcon,
  Settings as SettingsIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { usePathname, useRouter } from 'next/navigation';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { path: '/(dashboard)/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/(dashboard)/upload', label: 'Upload', icon: <UploadIcon /> },
  { path: '/(dashboard)/videos', label: 'Videos', icon: <VideosIcon /> },
  { path: '/(dashboard)/connect', label: 'Connect', icon: <ConnectIcon /> },
  { path: '/(dashboard)/settings', label: 'Settings', icon: <SettingsIcon /> },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => {
    return pathname === path || pathname?.startsWith(path + '/');
  };

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  return (
    <Box
      component="nav"
      sx={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: collapsed ? '80px' : '280px',
        backgroundColor: '#141414',
        borderRight: '1px solid #2a2a2a',
        transition: 'width 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1200,
      }}
    >
      {/* Logo Section */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          height: 64,
          borderBottom: '1px solid #2a2a2a',
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#000' }}>
            TF
          </Typography>
        </Box>
        {!collapsed && (
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              ml: 1.5,
              background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            TintFlip
          </Typography>
        )}
      </Box>

      {/* Navigation */}
      <List sx={{ flex: 1, py: 2, px: 1 }}>
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={collapsed ? item.label : ''} placement="right">
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    borderRadius: 2,
                    minHeight: 48,
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    px: collapsed ? 1 : 2,
                    backgroundColor: active ? '#F59E0B15' : 'transparent',
                    borderLeft: active ? '3px solid #F59E0B' : '3px solid transparent',
                    '&:hover': {
                      backgroundColor: active ? '#F59E0B20' : '#1a1a1a',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: collapsed ? 0 : 40,
                      color: active ? '#F59E0B' : '#9CA3AF',
                      justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontWeight: active ? 600 : 400,
                        color: active ? '#F59E0B' : '#fff',
                        fontSize: '0.95rem',
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* Toggle Button */}
      <Box
        sx={{
          p: 2,
          borderTop: '1px solid #2a2a2a',
          display: 'flex',
          justifyContent: collapsed ? 'center' : 'flex-end',
        }}
      >
        <IconButton
          onClick={onToggle}
          size="small"
          sx={{
            color: '#9CA3AF',
            '&:hover': { color: '#F59E0B', backgroundColor: '#1a1a1a' },
          }}
        >
          {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>
    </Box>
  );
}