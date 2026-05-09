'use client';

import { Box, Typography } from '@mui/material';

const styles = [
  {
    id: 'CERAMIC',
    name: 'CERAMIC',
    description: 'Clean, premium look',
    color: '#E5E7EB',
  },
  {
    id: 'CARBON',
    name: 'CARBON',
    description: 'Bold, matte, dark',
    color: '#1F2937',
  },
  {
    id: 'METALLIC',
    name: 'METALLIC',
    description: 'Shiny, reflective, futuristic',
    color: '#C0C0C0',
  },
  {
    id: 'HYBRID',
    name: 'HYBRID',
    description: 'Balanced, professional',
    color: '#6B7280',
  },
  {
    id: 'FLIM',
    name: 'FLIM',
    description: 'Budget-friendly, still valid',
    color: '#374151',
  },
];

interface StyleSelectorProps {
  selected: string;
  onChange: (style: string) => void;
}

export default function StyleSelector({ selected, onChange }: StyleSelectorProps) {
  return (
    <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
      {styles.map((style) => {
        const isSelected = selected === style.id;
        return (
          <Box
            key={style.id}
            onClick={() => onChange(style.id)}
            sx={{
              flexShrink: 0,
              width: 140,
              p: 2,
              borderRadius: 2,
              backgroundColor: '#1a1a1a',
              border: `2px solid ${isSelected ? '#F59E0B' : '#2a2a2a'}`,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: isSelected ? '#F59E0B' : '#3a3a3a',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: 60,
                borderRadius: 1,
                backgroundColor: style.color,
                mb: 1.5,
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%)',
                },
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: isSelected ? '#F59E0B' : '#fff',
                textAlign: 'center',
                display: 'block',
              }}
            >
              {style.name}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: '#9CA3AF',
                textAlign: 'center',
                display: 'block',
                mt: 0.5,
              }}
            >
              {style.description}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}