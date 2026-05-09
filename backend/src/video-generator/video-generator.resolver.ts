import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VideoGeneratorService, VideoGenerationResult } from './video-generator.service';
import { TtsService } from '../tts/tts.service';
import { TintService } from '../tints/tint.service';
import { VideoService } from '../videos/video.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { TintStatus, TintStyle, AspectRatio, VideoPlatform, VideoStatus } from '../tints/schemas/tint.schema';
import { JwtAuthGuard } from '../accounts/jwt-auth.guard';
import { InputType, Field, ObjectType } from '@nestjs/graphql';

@InputType()
export class GenerateVideoInput {
  @Field()
  tintId: string;

  @Field(() => VideoPlatform, { nullable: true })
  platform?: VideoPlatform;
}

@ObjectType()
export class VideoGenerationResponse {
  @Field()
  success: boolean;

  @Field({ nullable: true })
  videoUrl?: string;

  @Field({ nullable: true })
  thumbnailUrl?: string;

  @Field({ nullable: true })
  videoId?: string;

  @Field({ nullable: true })
  error?: string;
}

@Resolver()
export class VideoGeneratorResolver {
  constructor(
    private readonly videoGeneratorService: VideoGeneratorService,
    private readonly tintService: TintService,
    private readonly videoService: VideoService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly ttsService: TtsService,
  ) {}

  @Query(() => String)
  @UseGuards(JwtAuthGuard)
  async generateVideoCaption(
    @Args('vehicleInfo') vehicleInfo: string,
    @Args('style', { type: () => TintStyle }) style: TintStyle,
  ): Promise<string> {
    return this.ttsService.buildCaption(vehicleInfo, style, true);
  }

  @Query(() => [String])
  @UseGuards(JwtAuthGuard)
  async generateVideoHashtags(
    @Args('vehicleInfo') vehicleInfo: string,
    @Args('style', { type: () => TintStyle }) style: TintStyle,
  ): Promise<string[]> {
    return this.ttsService.getHashtags(style, vehicleInfo);
  }

  @Mutation(() => VideoGenerationResponse)
  @UseGuards(JwtAuthGuard)
  async generateVideo(
    @Context() context: any,
    @Args('input') input: GenerateVideoInput,
  ): Promise<VideoGenerationResponse> {
    const userId = context.req.user.sub;

    // Get the tint job
    const tint = await this.tintService.findById(input.tintId);
    if (!tint) {
      return {
        success: false,
        error: 'Tint job not found',
      };
    }

    // Verify ownership
    if (tint.userId.toString() !== userId) {
      return {
        success: false,
        error: 'Unauthorized access to this tint job',
      };
    }

    // Update status to processing
    await this.tintService.updateStatus(input.tintId, TintStatus.PROCESSING);

    try {
      // Generate the video
      const result = await this.videoGeneratorService.generateVideo({
        tintId: input.tintId,
        beforeImageUrl: tint.beforeImageUrl,
        afterImageUrl: tint.afterImageUrl,
        vehicleInfo: tint.vehicleInfo,
        tintStyle: tint.tintStyle,
        aspectRatio: tint.aspectRatio,
      });

      if (!result.success || !result.outputUrl) {
        await this.tintService.updateStatus(input.tintId, TintStatus.FAILED);
        return {
          success: false,
          error: result.error || 'Video generation failed',
        };
      }

      // Save video record
      const video = await this.videoService.create({
        tintId: input.tintId,
        outputUrl: result.outputUrl,
        platform: input.platform || VideoPlatform.TIKTOK,
        thumbnailUrl: result.thumbnailUrl,
        duration: result.duration,
      });

      // Update tint status to completed
      await this.tintService.updateStatus(input.tintId, TintStatus.COMPLETED);

      return {
        success: true,
        videoUrl: result.outputUrl,
        thumbnailUrl: result.thumbnailUrl,
        videoId: video._id.toString(),
      };
    } catch (error: any) {
      await this.tintService.updateStatus(input.tintId, TintStatus.FAILED);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Mutation(() => VideoGenerationResponse)
  @UseGuards(JwtAuthGuard)
  async regenerateVideo(
    @Context() context: any,
    @Args('tintId') tintId: string,
    @Args('platform', { type: () => VideoPlatform, nullable: true }) platform?: VideoPlatform,
  ): Promise<VideoGenerationResponse> {
    const userId = context.req.user.sub;

    const tint = await this.tintService.findById(tintId);
    if (!tint) {
      return { success: false, error: 'Tint job not found' };
    }

    if (tint.userId.toString() !== userId) {
      return { success: false, error: 'Unauthorized' };
    }

    return this.generateVideo(context, { tintId, platform });
  }
}
