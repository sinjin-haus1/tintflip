import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SocialService } from './social.service';
import { SocialAccount } from './schemas/social-account.schema';
import { JwtAuthGuard } from '../accounts/jwt-auth.guard';

@ObjectType()
export class AuthUrl {
  @Field()
  url: string;
}

@ObjectType()
export class SocialPostResult {
  @Field()
  success: boolean;

  @Field({ nullable: true })
  postId?: string;

  @Field({ nullable: true })
  postUrl?: string;

  @Field({ nullable: true })
  error?: string;
}

@Resolver(() => SocialAccount)
export class SocialResolver {
  constructor(private readonly socialService: SocialService) {}

  @Query(() => [SocialAccount])
  @UseGuards(JwtAuthGuard)
  async mySocialAccounts(@Context() context: any): Promise<SocialAccount[]> {
    const userId = context.req.user.sub;
    return this.socialService.getSocialAccounts(userId);
  }

  @Query(() => SocialAccount, { nullable: true })
  @UseGuards(JwtAuthGuard)
  async socialAccount(
    @Context() context: any,
    @Args('platform') platform: string,
  ): Promise<SocialAccount | null> {
    const userId = context.req.user.sub;
    return this.socialService.getActiveAccount(userId, platform);
  }

  @Query(() => AuthUrl)
  @UseGuards(JwtAuthGuard)
  async tiktokAuthUrl(): Promise<AuthUrl> {
    const url = await this.socialService.getTikTokAuthUrl();
    return { url };
  }

  @Query(() => AuthUrl)
  @UseGuards(JwtAuthGuard)
  async instagramAuthUrl(): Promise<AuthUrl> {
    const url = await this.socialService.getInstagramAuthUrl();
    return { url };
  }

  @Query(() => AuthUrl)
  @UseGuards(JwtAuthGuard)
  async youtubeAuthUrl(): Promise<AuthUrl> {
    const url = await this.socialService.getYouTubeAuthUrl();
    return { url };
  }

  @Mutation(() => SocialAccount)
  @UseGuards(JwtAuthGuard)
  async disconnectSocialAccount(
    @Context() context: any,
    @Args('platform') platform: string,
  ): Promise<SocialAccount> {
    const userId = context.req.user.sub;
    await this.socialService.disconnectAccount(userId, platform);
    return this.socialService.getActiveAccount(userId, platform) as any;
  }

  @Mutation(() => SocialPostResult)
  @UseGuards(JwtAuthGuard)
  async postVideoToTikTok(
    @Args('videoUrl') videoUrl: string,
    @Args('caption') caption: string,
    @Args('hashtags', { type: () => [String] }) hashtags: string[],
  ): Promise<SocialPostResult> {
    return this.socialService.postToTikTok(videoUrl, caption, hashtags);
  }

  @Mutation(() => SocialPostResult)
  @UseGuards(JwtAuthGuard)
  async postVideoToInstagram(
    @Args('videoUrl') videoUrl: string,
    @Args('caption') caption: string,
    @Args('hashtags', { type: () => [String] }) hashtags: string[],
  ): Promise<SocialPostResult> {
    return this.socialService.postToInstagram(videoUrl, caption, hashtags);
  }

  @Mutation(() => SocialPostResult)
  @UseGuards(JwtAuthGuard)
  async postVideoToYouTube(
    @Args('videoUrl') videoUrl: string,
    @Args('title') title: string,
    @Args('description') description: string,
    @Args('hashtags', { type: () => [String] }) hashtags: string[],
  ): Promise<SocialPostResult> {
    return this.socialService.postToYouTube(videoUrl, title, description, hashtags);
  }

  @Mutation(() => SocialAccount)
  @UseGuards(JwtAuthGuard)
  async handleTikTokCallback(
    @Args('code') code: string,
    @Context() context: any,
  ): Promise<SocialAccount> {
    const userId = context.req.user.sub;
    const tokens = await this.socialService.exchangeTikTokCode(code);
    return this.socialService.saveSocialAccount({
      userId,
      platform: 'tiktok',
      platformUserId: tokens.openId,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  }

  @Mutation(() => SocialAccount)
  @UseGuards(JwtAuthGuard)
  async handleInstagramCallback(
    @Args('code') code: string,
    @Context() context: any,
  ): Promise<SocialAccount> {
    const userId = context.req.user.sub;
    const tokens = await this.socialService.exchangeInstagramCode(code);
    return this.socialService.saveSocialAccount({
      userId,
      platform: 'instagram',
      platformUserId: tokens.userId,
      accessToken: tokens.accessToken,
    });
  }

  @Mutation(() => SocialAccount)
  @UseGuards(JwtAuthGuard)
  async handleYouTubeCallback(
    @Args('code') code: string,
    @Context() context: any,
  ): Promise<SocialAccount> {
    const userId = context.req.user.sub;
    const tokens = await this.socialService.exchangeYouTubeCode(code);
    return this.socialService.saveSocialAccount({
      userId,
      platform: 'youtube',
      platformUserId: `youtube_${Date.now()}`,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  }
}
