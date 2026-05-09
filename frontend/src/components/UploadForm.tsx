'use client';

import { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Image as ImageIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import StyleSelector from './StyleSelector';

interface UploadFormProps {
  onSuccess?: (videoUrl: string) => void;
}

const aspectRatios = [
  { value: '9:16', label: '9:16 (TikTok/Reels)', platform: 'TikTok, Instagram Reels' },
  { value: '1:1', label: '1:1 (Instagram)', platform: 'Instagram Feed' },
  { value: '16:9', label: '16:9 (YouTube)', platform: 'YouTube Shorts' },
];

export default function UploadForm({ onSuccess }: UploadFormProps) {
  const [beforeImage, setBeforeImage] = useState<File | null>(null);
  const [afterImage, setAfterImage] = useState<File | null>(null);
  const [beforePreview, setBeforePreview] = useState<string | null>(null);
  const [afterPreview, setAfterPreview] = useState<string | null>(null);
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [tintStyle, setTintStyle] = useState('CERAMIC');
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<'before' | 'after' | null>(null);

  const handleDrag = useCallback((e: React.DragEvent, type: 'before' | 'after') => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(type);
    } else if (e.type === 'dragleave') {
      setDragActive(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, type: 'before' | 'after') => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);
    
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file, type);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file, type);
    }
  };

  const processFile = (file: File, type: 'before' | 'after') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (type === 'before') {
        setBeforeImage(file);
        setBeforePreview(result);
      } else {
        setAfterImage(file);
        setAfterPreview(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!beforeImage || !afterImage || !vehicleInfo || !businessName) {
      setError('Please fill in all fields and upload both images');
      return;
    }

    setError('');
    setLoading(true);
    setStatus('processing');

    try {
      // Simulate video generation - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // For demo, generate a placeholder video URL
      const demoVideoUrl = 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4';
      setGeneratedVideoUrl(demoVideoUrl);
      setStatus('success');
      onSuccess?.(demoVideoUrl);
    } catch (err) {
      setStatus('error');
      setError('Failed to generate video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBeforeImage(null);
    setAfterImage(null);
    setBeforePreview(null);
    setAfterPreview(null);
    setVehicleInfo('');
    setBusinessName('');
    setStatus('idle');
    setError('');
    setGeneratedVideoUrl(null);
  };

  const DropZone = ({
    label,
    image,
    preview,
    type,
  }: {
    label: string;
    image: File | null;
    preview: string | null;
    type: 'before' | 'after';
  }) => (
    <Box
      onDragEnter={(e) => handleDrag(e, type)}
      onDragLeave={(e) => handleDrag(e, type)}
      onDragOver={(e) => handleDrag(e, type)}
      onDrop={(e) => handleDrop(e, type)}
      sx={{
        border: `2px dashed ${dragActive === type ? '#F59E0B' : image ? '#10B981' : '#2a2a2a'}`,
        borderRadius: 2,
        p: 3,
        textAlign: 'center',
        backgroundColor: dragActive === type ? '#F59E0B10' : '#0a0a0a',
        transition: 'all 0.2s ease',
        cursor: 'pointer',
        position: 'relative',
        minHeight: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={() => document.getElementById(`file-${type}`)?.click()}
    >
      <input
        id={`file-${type}`}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e, type)}
        style={{ display: 'none' }}
      />
      
      {preview ? (
        <>
          <Box
            component="img"
            src={preview}
            alt={label}
            sx={{
              width: '100%',
              maxHeight: 180,
              objectFit: 'contain',
              borderRadius: 1,
              mb: 2,
            }}
          />
          <Chip
            icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
            label={image?.name || 'Uploaded'}
            size="small"
            sx={{ backgroundColor: '#10B98120', color: '#10B981' }}
          />
        </>
      ) : (
        <>
          <UploadIcon sx={{ fontSize: 48, color: '#9CA3AF', mb: 2 }} />
          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
            {label}
          </Typography>
          <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
            Drag & drop or click to upload
          </Typography>
        </>
      )}
    </Box>
  );

  return (
    <Card sx={{ backgroundColor: '#141414', border: '1px solid #2a2a2a' }}>
      <CardContent sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {status === 'success' && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={handleReset}>
                Create Another
              </Button>
            }
          >
            Video generated successfully! 
            {generatedVideoUrl && (
              <Button
                startIcon={<DownloadIcon />}
                sx={{ ml: 2, color: '#10B981' }}
                onClick={() => window.open(generatedVideoUrl, '_blank')}
              >
                Download Video
              </Button>
            )}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Image Upload Section */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Upload Images
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <DropZone label="Before Image" image={beforeImage} preview={beforePreview} type="before" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DropZone label="After Image" image={afterImage} preview={afterPreview} type="after" />
              </Grid>
            </Grid>
          </Grid>

          {/* Vehicle & Business Info */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Vehicle Info"
              placeholder="e.g., 2024 Tesla Model 3"
              value={vehicleInfo}
              onChange={(e) => setVehicleInfo(e.target.value)}
              disabled={loading}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Business Name"
              placeholder="e.g., TintKing Pro"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              disabled={loading}
            />
          </Grid>

          {/* Style Selector */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Tint Style
            </Typography>
            <StyleSelector selected={tintStyle} onChange={setTintStyle} />
          </Grid>

          {/* Aspect Ratio */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Aspect Ratio</InputLabel>
              <Select
                value={aspectRatio}
                label="Aspect Ratio"
                onChange={(e) => setAspectRatio(e.target.value)}
                disabled={loading}
              >
                {aspectRatios.map((ratio) => (
                  <MenuItem key={ratio.value} value={ratio.value}>
                    <Box>
                      <Typography variant="body1">{ratio.label}</Typography>
                      <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
                        {ratio.platform}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Generate Button */}
          <Grid item xs={12}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={loading || status === 'success'}
              sx={{ py: 2, fontSize: '1.1rem' }}
            >
              {loading ? 'Generating Video...' : 'Generate Video'}
            </Button>
          </Grid>

          {/* Progress Bar */}
          {status === 'processing' && (
            <Grid item xs={12}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: '#F59E0B' }}>
                    Generating your video...
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#9CA3AF' }}>
                    This may take a few moments
                  </Typography>
                </Box>
                <LinearProgress
                  variant="indeterminate"
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#2a2a2a',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#F59E0B',
                    },
                  }}
                />
              </Box>
            </Grid>
          )}
        </Grid>

        {/* Preview Section */}
        {status === 'success' && generatedVideoUrl && (
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #2a2a2a' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Generated Video Preview
            </Typography>
            <Box
              sx={{
                backgroundColor: '#0a0a0a',
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid #2a2a2a',
              }}
            >
              <video
                src={generatedVideoUrl}
                controls
                style={{ width: '100%', maxHeight: 400 }}
              />
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}