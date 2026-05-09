import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { VideoService } from './video.service';
import { Video, VideoPlatform, VideoStatus } from './schemas/video.schema';
import { JwtAuthGuard } from '../accounts/jwt-auth.guard';

@InputType()
export class CreateVideoInput {
  @Field()
  tintId: string;

  @Field()
  outputUrl: string;

  @Field(() => VideoPlatform)
  platform: VideoPlatform;

  @Field({ nullable: true })
  thumbnailUrl?: string;

  @Field({ nullable: true })
  duration?: number;
}

@ObjectType()
export class VideoStatistics {
  @Field()
  total: number;

  @Field()
  generated: number;

  @Field()
  posted: number;

  @Field()
  failed: number;

  @Field(() => Object)
  byPlatform: Record<string, number>;
}

@Resolver(() => Video)
export class VideoResolver {
  constructor(private readonly videoService: VideoService) {}

  @Query(() => Video)
  async video(@Args('id') id: string): Promise<Video | null> {
    return this.videoService.findById(id);
  }

  @Query(() => [Video])
  @UseGuards(JwtAuthGuard)
  async myVideos(@Context() context: any): Promise<Video[]> {
    const userId = context.req.user.sub;
    return this.videoService.findByUserId(userId);
  }

  @Query(() => [Video])
  async videosByTint(@Args('tintId') tintId: string): Promise<Video[]> {
    return this.videoService.findByTintId(tintId);
  }

  @Query(() => [Video])
  async videosByPlatform(
    @Args('platform', { type: () => VideoPlatform }) platform: VideoPlatform,
  ): Promise<Video[]> {
    return this.videoService.findByPlatform(platform);
  }

  @Mutation(() => Video)
  async updateVideoStatus(
    @Args('id') id: string,
    @Args('status', { type: () => VideoStatus }) status: VideoStatus,
  ): Promise<Video> {
    return this.videoService.updateStatus(id, status);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async deleteVideo(@Args('id') id: string): Promise<boolean> {
    return this.videoService.delete(id);
  }

  @Query(() => VideoStatistics)
  @UseGuards(JwtAuthGuard)
  async myVideoStatistics(@Context() context: any): Promise<VideoStatistics> {
    const userId = context.req.user.sub;
    return this.videoService.getVideoStats(userId);
  }
}
