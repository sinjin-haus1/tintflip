'use client';

import { Box, Dialog, DialogContent, IconButton, Typography, Slider } from '@mui/material';
import {
  Close as CloseIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  VolumeUp as VolumeIcon,
  Fullscreen as FullscreenIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useState, useRef, useEffect } from 'react';

interface VideoPlayerProps {
  open: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
}

export default function VideoPlayer({ open, onClose, videoUrl, title }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    if (!open) {
      setPlaying(false);
      setProgress(0);
    }
  }, [open]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setPlaying(!playing);
    }
  };

  const handleProgressChange = (_: Event, value: number | number[]) => {
    if (videoRef.current && typeof value === 'number') {
      videoRef.current.currentTime = (value / 100) * videoRef.current.duration;
      setProgress(value);
    }
  };

  const handleVolumeChange = (_: Event, value: number | number[]) => {
    if (videoRef.current && typeof value === 'number') {
      videoRef.current.volume = value;
      setVolume(value);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const progressPercent = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(progressPercent);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `${title}.mp4`;
    link.click();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: '#0a0a0a',
          border: '1px solid #2a2a2a',
          maxHeight: '90vh',
        },
      }}
    >
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderBottom: '1px solid #2a2a2a',
          }}
        >
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
              Video Preview
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={handleDownload} sx={{ color: '#F59E0B' }}>
              <DownloadIcon />
            </IconButton>
            <IconButton onClick={onClose} sx={{ color: '#9CA3AF' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Video Container */}
        <Box
          sx={{
            position: 'relative',
            backgroundColor: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            aspectRatio: '16/9',
          }}
        >
          <video
            ref={videoRef}
            src={videoUrl}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setPlaying(false)}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
            }}
          />
          
          {/* Play Button Overlay */}
          {!playing && (
            <Box
              onClick={togglePlay}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 80,
                height: 80,
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: '#F59E0B',
                },
              }}
            >
              <PlayIcon sx={{ fontSize: 40, color: '#000' }} />
            </Box>
          )}
        </Box>

        {/* Controls */}
        <Box sx={{ p: 2, borderTop: '1px solid #2a2a2a' }}>
          {/* Progress Bar */}
          <Slider
            value={progress}
            onChange={handleProgressChange}
            sx={{
              color: '#F59E0B',
              '& .MuiSlider-thumb': {
                width: 12,
                height: 12,
              },
            }}
          />
          
          {/* Control Buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton onClick={togglePlay} sx={{ color: '#fff' }}>
                {playing ? <PauseIcon /> : <PlayIcon />}
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 120 }}>
                <VolumeIcon sx={{ color: '#9CA3AF', fontSize: 20 }} />
                <Slider
                  size="small"
                  value={volume}
                  onChange={handleVolumeChange}
                  sx={{
                    color: '#F59E0B',
                    '& .MuiSlider-thumb': { width: 10, height: 10 },
                  }}
                />
              </Box>
            </Box>
            <IconButton sx={{ color: '#9CA3AF' }}>
              <FullscreenIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}