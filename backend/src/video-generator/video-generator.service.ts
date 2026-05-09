import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { TtsService } from '../tts/tts.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { TintStyle, AspectRatio } from '../tints/schemas/tint.schema';

export interface VideoGenerationInput {
  tintId: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  vehicleInfo: string;
  tintStyle: TintStyle;
  aspectRatio: AspectRatio;
}

export interface VideoGenerationResult {
  success: boolean;
  outputUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  error?: string;
}

// Style-specific visual configurations
interface StyleConfig {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  textGlow: string;
  fontSize: number;
  musicGenre: string;
  filter: string;
}

const STYLE_CONFIGS: Record<TintStyle, StyleConfig> = {
  [TintStyle.CERAMIC]: {
    name: 'Ceramic',
    primaryColor: '#4A90D9',    // Cool blue - premium feel
    secondaryColor: '#1E3A5F',
    textColor: '#FFFFFF',
    textGlow: '#4A90D9',
    fontSize: 48,
    musicGenre: 'chill-ambient',
    filter: 'curved',           // Clean, cinematic
  },
  [TintStyle.CARBON]: {
    name: 'Carbon',
    primaryColor: '#2C2C2C',    // Bold dark gray
    secondaryColor: '#000000',
    textColor: '#FFFFFF',
    textGlow: '#FF5722',
    fontSize: 52,
    musicGenre: 'hip-hop',
    filter: 'contrast',         // Bold, dramatic
  },
  [TintStyle.METALLIC]: {
    name: 'Metallic',
    primaryColor: '#C0C0C0',    // Shiny silver
    secondaryColor: '#808080',
    textColor: '#FFFFFF',
    textGlow: '#E0E0E0',
    fontSize: 50,
    musicGenre: 'electronic',
    filter: 'vibrant',          // Reflective, futuristic
  },
  [TintStyle.HYBRID]: {
    name: 'Hybrid',
    primaryColor: '#4CAF50',     // Balanced green
    secondaryColor: '#2E7D32',
    textColor: '#FFFFFF',
    textGlow: '#4CAF50',
    fontSize: 48,
    musicGenre: 'pop-upbeat',
    filter: 'smooth',           // Professional, balanced
  },
  [TintStyle.FLIM]: {
    name: 'FLIM',
    primaryColor: '#FF9800',     // Budget-friendly orange
    secondaryColor: '#F57C00',
    textColor: '#FFFFFF',
    textGlow: '#FF9800',
    fontSize: 46,
    musicGenre: 'energetic',
    filter: 'bright',           // Still valid, clean look
  },
};

const ASPECT_RATIOS: Record<AspectRatio, { width: number; height: number; label: string }> = {
  [AspectRatio.RATIO_9_16]: { width: 1080, height: 1920, label: '9:16' },
  [AspectRatio.RATIO_1_1]: { width: 1080, height: 1080, label: '1:1' },
  [AspectRatio.RATIO_16_9]: { width: 1920, height: 1080, label: '16:9' },
};

@Injectable()
export class VideoGeneratorService {
  private readonly logger = new Logger(VideoGeneratorService.name);
  private readonly outputDir: string;
  private readonly tempDir: string;
  private readonly musicDir: string;

  constructor(
    private configService: ConfigService,
    private ttsService: TtsService,
    private cloudinaryService: CloudinaryService,
  ) {
    this.outputDir = this.configService.get('ffmpeg.outputDir') || './output';
    this.tempDir = this.configService.get('ffmpeg.tempDir') || './temp';
    this.musicDir = this.configService.get('ffmpeg.musicDir') || './assets/music';

    // Ensure directories exist
    [this.outputDir, this.tempDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async generateVideo(input: VideoGenerationInput): Promise<VideoGenerationResult> {
    const { tintId, beforeImageUrl, afterImageUrl, vehicleInfo, tintStyle, aspectRatio } = input;

    this.logger.log(`Starting video generation for tint ${tintId}`);
    this.logger.log(`Style: ${tintStyle}, Aspect: ${aspectRatio}`);

    try {
      const outputDimensions = ASPECT_RATIOS[aspectRatio];
      const styleConfig = STYLE_CONFIGS[tintStyle];

      // Generate TTS audio for the hook
      const styleHook = this.ttsService.getStyleHook(tintStyle);
      const vehicleHook = this.ttsService.getVehicleHook(vehicleInfo);
      const fullText = `${styleHook} ${vehicleHook}`;

      let audioPath = '';
      try {
        const ttsResult = await this.ttsService.synthesize(fullText);
        audioPath = ttsResult.audioUrl;
        this.logger.log(`TTS generated: ${audioPath}`);
      } catch (ttsError: any) {
        this.logger.warn(`TTS failed, proceeding without voice: ${ttsError.message}`);
      }

      // Download images if they're URLs
      const beforePath = await this.downloadImage(beforeImageUrl, `${tintId}_before`);
      const afterPath = await this.downloadImage(afterImageUrl, `${tintId}_after`);

      if (!beforePath || !afterPath) {
        throw new Error('Failed to download images');
      }

      // Generate the video using FFmpeg
      const outputFilename = `tint_${tintId}_${aspectRatio.replace(':', 'x')}_${Date.now()}.mp4`;
      const outputPath = path.join(this.outputDir, outputFilename);

      await this.createVideoWithTransition(
        beforePath,
        afterPath,
        outputPath,
        {
          ...outputDimensions,
          style: tintStyle,
          styleConfig,
          text: vehicleInfo,
          styleName: styleConfig.name,
          audioPath,
        },
      );

      // Upload to Cloudinary
      let outputUrl = outputPath;
      try {
        const uploadResult = await this.cloudinaryService.uploadVideo(outputPath);
        outputUrl = uploadResult.secureUrl;
        this.logger.log(`Uploaded to Cloudinary: ${outputUrl}`);
      } catch (uploadError: any) {
        this.logger.warn(`Cloudinary upload failed: ${uploadError.message}, using local file`);
      }

      // Generate thumbnail
      let thumbnailUrl = '';
      try {
        thumbnailUrl = await this.cloudinaryService.generateThumbnail(
          path.basename(outputPath, '.mp4'),
        );
      } catch (thumbError: any) {
        this.logger.warn(`Thumbnail generation failed: ${thumbError.message}`);
      }

      // Clean up temp files
      this.cleanupTempFiles([beforePath, afterPath, audioPath].filter(Boolean));

      this.logger.log(`Video generation complete: ${outputUrl}`);

      return {
        success: true,
        outputUrl,
        thumbnailUrl,
        duration: 15, // Estimated duration in seconds
      };
    } catch (error: any) {
      this.logger.error(`Video generation failed: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  private async downloadImage(url: string, filename: string): Promise<string | null> {
    try {
      const ext = path.extname(url) || '.jpg';
      const localPath = path.join(this.tempDir, `${filename}${ext}`);

      // If it's already a local file, return as-is
      if (fs.existsSync(url)) {
        return url;
      }

      // Use ffmpeg to fetch and save the image
      await this.downloadWithFFmpeg(url, localPath);

      return localPath;
    } catch (error: any) {
      this.logger.error(`Failed to download image ${url}: ${error.message}`);
      return null;
    }
  }

  private downloadWithFFmpeg(url: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(url)
        .output(outputPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
  }

  private createVideoWithTransition(
    beforePath: string,
    afterPath: string,
    outputPath: string,
    options: {
      width: number;
      height: number;
      style: TintStyle;
      styleConfig: StyleConfig;
      text: string;
      styleName: string;
      audioPath: string;
    },
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const { width, height, styleConfig, text, styleName, audioPath } = options;

      // Build FFmpeg filter complex for cinematic before→after transition
      const filterComplex = this.buildTransitionFilter(
        beforePath,
        afterPath,
        width,
        height,
        styleConfig,
        text,
        styleName,
      );

      let command = ffmpeg();

      // Add inputs
      command = command.input(beforePath).input(afterPath);

      // Add audio if available
      if (audioPath && fs.existsSync(audioPath)) {
        command = command.input(audioPath);
      }

      // Apply filters
      command = command
        .complexFilter(filterComplex)
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '23',
          '-c:a', 'aac',
          '-b:a', '128k',
          '-movflags', '+faststart',
        ])
        .output(outputPath)
        .on('start', (cmdLine) => {
          this.logger.log(`FFmpeg command: ${cmdLine}`);
        })
        .on('progress', (progress) => {
          if (progress.percent) {
            this.logger.log(`Processing: ${Math.round(progress.percent)}%`);
          }
        })
        .on('end', () => {
          this.logger.log('Video encoding complete');
          resolve();
        })
        .on('error', (err, stdout, stderr) => {
          this.logger.error(`FFmpeg error: ${err.message}`);
          this.logger.error(`Stderr: ${stderr}`);
          reject(err);
        });

      command.run();
    });
  }

  private buildTransitionFilter(
    beforePath: string,
    afterPath: string,
    width: number,
    height: number,
    styleConfig: StyleConfig,
    text: string,
    styleName: string,
  ): string[] {
    const filters: string[] = [];

    // Create scaled versions of before/after images to fit target dimensions
    // Using 'w=iw:h=ih' maintains aspect ratio and centers with padding
    const centered = `center_crop_${width}x${height}`;

    filters.push(
      // Scale and crop before image to fill the frame
      `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[before]`,
      // Scale and crop after image
      `[1:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[after]`,
    );

    // Apply style-specific color grading
    const colorGrade = this.getColorGradeFilter(styleConfig);
    filters.push(`[before]${colorGrade}[before_graded]`);
    filters.push(`[after]${colorGrade}[after_graded]`);

    // Create crossfade transition (2 seconds, 30fps = 60 frames)
    const transitionDuration = 2;
    const fps = 30;

    // Stack the two images and crossfade
    filters.push(
      `[before_graded][after_graded]`,
      `overlay=0:0:enable='between(t,${transitionDuration},${transitionDuration * 2})'[crossfade]`,
    );

    // Actually use a proper crossfade
    filters.push(
      `[before_graded]split[tmp1][tmp2];[tmp1]trim=0:${transitionDuration}:duration=${transitionDuration + 0.1}[before_trimmed];[tmp2]trim=${transitionDuration}:[after_trimmed];[before_trimmed][after_trimmed]crossfade=duration=${transitionDuration}:offset=0[transitioned]`,
    );

    // Add text overlay
    const textOverlay = this.buildTextOverlayFilter(text, styleName, width, height, styleConfig);
    filters.push(`[transitioned]${textOverlay}[with_text]`);

    // Select final output
    filters.push(`[with_text]`);

    return filters.filter(f => f.length > 0);
  }

  private getColorGradeFilter(styleConfig: StyleConfig): string {
    // Apply style-specific color grading
    switch (styleConfig.filter) {
      case 'curved': // CERAMIC - clean, premium, cool tones
        return ` curves=master=0.5/0.4:0.55/0.5:0.6/0.65:0.5/0.45`;
      case 'contrast': // CARBON - bold, dark, matte finish
        return ` eq=brightness=-0.1:contrast=1.3`;
      case 'vibrant': // METALLIC - shiny, reflective, futuristic
        return ` eq=brightness=0.05:contrast=1.2:saturation=1.3`;
      case 'smooth': // HYBRID - balanced, professional
        return ` eq=brightness=0:contrast=1.1`;
      case 'bright': // FLIM - budget option, still valid
        return ` eq=brightness=0.1:contrast=1.0`;
      default:
        return '';
    }
  }

  private buildTextOverlayFilter(
    text: string,
    styleName: string,
    width: number,
    height: number,
    styleConfig: StyleConfig,
  ): string {
    const fontSize = styleConfig.fontSize;
    const fontColor = styleConfig.textColor;
    const shadowColor = styleConfig.textGlow;

    // Position text in bottom third of video
    const textY = height - 200;
    const styleY = height - 280;
    const centerX = (width - 0) / 2;

    // Escape special characters for FFmpeg drawtext
    const escapedText = text.replace(/'/g, "'\\''").toUpperCase();
    const escapedStyle = styleName.toUpperCase();

    // Build the filter with multiple lines of text
    const filters: string[] = [
      `drawtext=text='${escapedText}':`,
      `fontsize=${fontSize}:`,
      `fontcolor=${fontColor}:`,
      `x=(w-text_w)/2:`,
      `y=${textY}:`,
      `borderw=2:`,
      `bordercolor=${shadowColor}`,
    ];

    // Add style name above
    const styleFilters: string[] = [
      `drawtext=text='${escapedStyle} TINT':`,
      `fontsize=${fontSize - 8}:`,
      `fontcolor=${fontColor}:`,
      `x=(w-text_w)/2:`,
      `y=${styleY}:`,
      `borderw=2:`,
      `bordercolor=${shadowColor}`,
    ];

    return filters.join('') + ',' + styleFilters.join('');
  }

  private cleanupTempFiles(paths: string[]): void {
    paths.forEach(p => {
      if (p && fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
          this.logger.log(`Cleaned up temp file: ${p}`);
        } catch (err) {
          this.logger.warn(`Failed to clean up temp file ${p}: ${err}`);
        }
      }
    });
  }

  async generateThumbnail(localVideoPath: string): Promise<string> {
    const thumbnailPath = path.join(
      this.tempDir,
      `thumb_${path.basename(localVideoPath, '.mp4')}_${Date.now()}.jpg`,
    );

    return new Promise((resolve, reject) => {
      ffmpeg(localVideoPath)
        .screenshots({
          timestamps: ['00:00:02'],
          filename: path.basename(thumbnailPath),
          folder: path.dirname(thumbnailPath),
          size: '400x400',
        })
        .on('end', () => resolve(thumbnailPath))
        .on('error', (err) => reject(err));
    });
  }

  async getVideoInfo(localVideoPath: string): Promise<{
    duration: number;
    width: number;
    height: number;
  }> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(localVideoPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          const videoStream = metadata.streams.find(s => s.codec_type === 'video');
          resolve({
            duration: metadata.format.duration || 0,
            width: videoStream?.width || 0,
            height: videoStream?.height || 0,
          });
        }
      });
    });
  }
}
