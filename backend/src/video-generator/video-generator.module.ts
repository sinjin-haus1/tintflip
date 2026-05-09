import { Module } from '@nestjs/common';
import { VideoGeneratorService } from './video-generator.service';
import { VideoGeneratorResolver } from './video-generator.resolver';
import { TtsModule } from '../tts/tts.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { TintsModule } from '../tints/tint.module';
import { VideosModule } from '../videos/video.module';
import { AccountsModule } from '../accounts/account.module';

@Module({
  imports: [
    TtsModule,
    CloudinaryModule,
    TintsModule,
    VideosModule,
    AccountsModule,
  ],
  providers: [VideoGeneratorService, VideoGeneratorResolver],
  exports: [VideoGeneratorService],
})
export class VideoGeneratorModule {}
