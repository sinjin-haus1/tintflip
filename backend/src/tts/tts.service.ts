import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

export interface TtsResult {
  audioUrl: string;
  duration: number;
}

export interface TintHook {
  style: string;
  hook: string;
}

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private readonly apiKey: string;
  private readonly voiceId: string;
  private readonly provider: string;

  // Tinting-specific hooks for each style
  private readonly styleHooks: Record<string, string[]> = {
    CERAMIC: [
      'Ceramic tint. The premium choice.',
      'This Model 3 got the full ceramic treatment.',
      'Level up your ride with ceramic tint.',
      'Ceramic tint. Worth every penny.',
      'The difference is clear. Ceramic tint.',
    ],
    CARBON: [
      'Carbon fiber tint. Bold and beautiful.',
      'This one got the carbon treatment.',
      'Carbon. For those who mean business.',
      'Dark, bold, carbon fiber.',
      'Carbon tint. Maximum performance.',
    ],
    METALLIC: [
      'Metallic shine. Heads will turn.',
      'This ride got the metallic treatment.',
      'Metallic tint. Futuristic vibes.',
      'Shiny and sleek. Metallic tint.',
      'Metallic finish for the win.',
    ],
    HYBRID: [
      'Hybrid tint. Best of both worlds.',
      'This one got the hybrid package.',
      'Hybrid. Professional results.',
      'The sweet spot. Hybrid tint.',
      'Hybrid tint. Balanced perfection.',
    ],
    FLIM: [
      'FLIM tint. Budget-friendly upgrade.',
      'Even on a budget, you win.',
      'FLIM. Smart choice, great results.',
      'FLIM tint delivers.',
      'Quality tint, affordable FLIM.',
    ],
  };

  // Trending viral hooks
  private readonly viralHooks: string[] = [
    'Wait for the before and after 🤯',
    'Transformation Thursday 🚗',
    'POV: Your car just got a makeover',
    'Nobody asked but here it is anyway',
    'POV: You finally tint your windows',
    'Plot twist: The after is the real deal',
    'Before vs After. No filter.',
    '3 year update on this tint job',
    'She tinted the windows and never looked back',
    'Car tinting that actually hits different',
    'This is what premium looks like',
    'Not sponsored but trust me on this one',
    'This transformation is illegal in 12 states',
    'POV: You work at a tint shop',
    'When the customer says "just a little darker"',
  ];

  constructor(private configService: ConfigService) {
    this.provider = this.configService.get('tts.provider') || 'elevenlabs';
    this.apiKey = this.configService.get('tts.apiKey') || '';
    this.voiceId = this.configService.get('tts.voiceId') || '';
  }

  async synthesize(text: string): Promise<TtsResult> {
    if (this.provider === 'elevenlabs' && this.apiKey) {
      return this.synthesizeWithElevenLabs(text);
    }

    // Fallback: return a placeholder result
    this.logger.warn(`TTS provider ${this.provider} not fully configured, returning placeholder`);
    return {
      audioUrl: '',
      duration: this.estimateDuration(text),
    };
  }

  private async synthesizeWithElevenLabs(text: string): Promise<TtsResult> {
    try {
      const response = await axios.post(
        `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true,
          },
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          responseType: 'arraybuffer',
        },
      );

      const outputPath = path.join(
        this.configService.get('ffmpeg.tempDir') || './temp',
        `tts_${Date.now()}.mp3`,
      );

      // Ensure directory exists
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(outputPath, response.data);

      this.logger.log(`TTS generated: ${outputPath}`);

      return {
        audioUrl: outputPath,
        duration: this.estimateDuration(text),
      };
    } catch (error: any) {
      this.logger.error(`ElevenLabs TTS error: ${error.message}`);
      throw error;
    }
  }

  getStyleHook(style: string): string {
    const hooks = this.styleHooks[style] || this.styleHooks['CERAMIC'];
    return hooks[Math.floor(Math.random() * hooks.length)];
  }

  getViralHook(): string {
    return this.viralHooks[Math.floor(Math.random() * this.viralHooks.length)];
  }

  getVehicleHook(vehicleInfo: string): string {
    return `This ${vehicleInfo} got the full treatment.`;
  }

  getTransformationHook(): string {
    return 'Look at that transformation.';
  }

  buildCaption(vehicleInfo: string, style: string, includeHashtags: boolean = true): string {
    const parts = [
      this.getViralHook(),
      this.getStyleHook(style),
      this.getVehicleHook(vehicleInfo),
      this.getTransformationHook(),
    ];

    let caption = parts.join(' ');

    if (includeHashtags) {
      caption += '\n\n#WindowTint #TintJob #' + style.replace(' ', '') + ' #' +
        vehicleInfo.split(' ')[0] + 'Tint #CarTinting #CarWrapping #AutoDetailing';
    }

    return caption;
  }

  getHashtags(style: string, vehicleInfo: string): string[] {
    const hashtags = [
      '#WindowTint',
      '#TintJob',
      '#CarTinting',
      '#CarWrapping',
      '#AutoDetailing',
    ];

    const styleHashtag = '#' + style.replace(' ', '') + 'Tint';
    if (!hashtags.includes(styleHashtag)) {
      hashtags.push(styleHashtag);
    }

    // Add vehicle make
    const vehicleMake = vehicleInfo.split(' ')[0];
    if (vehicleMake) {
      hashtags.push('#' + vehicleMake + 'Tint');
      hashtags.push('#' + vehicleMake);
    }

    return hashtags;
  }

  private estimateDuration(text: string): number {
    // Average speaking rate: ~150 words per minute
    const words = text.split(' ').length;
    return Math.ceil((words / 150) * 60);
  }
}
