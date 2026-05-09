import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Video, VideoSchema } from './schemas/video.schema';
import { VideoService } from './video.service';
import { VideoResolver } from './video.resolver';
import { AccountsModule } from '../accounts/account.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    AccountsModule,
  ],
  providers: [VideoService, VideoResolver],
  exports: [VideoService],
})
export class VideosModule {}
