import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { SocialAccount, SocialAccountDocument } from './schemas/social-account.schema';

export interface SocialPostResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(
    @InjectModel(SocialAccount.name) private socialAccountModel: Model<SocialAccountDocument>,
    private configService: ConfigService,
  ) {}

  async saveSocialAccount(data: {
    userId: string;
    platform: string;
    platformUserId: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
    username?: string;
    displayName?: string;
    profileImageUrl?: string;
  }): Promise<SocialAccount> {
    const existing = await this.socialAccountModel.findOne({
      userId: data.userId,
      platform: data.platform,
    });

    if (existing) {
      Object.assign(existing, data);
      return existing.save();
    }

    const account = new this.socialAccountModel(data);
    return account.save();
  }

  async getSocialAccounts(userId: string, platform?: string): Promise<SocialAccount[]> {
    const query: any = { userId, isActive: true };
    if (platform) {
      query.platform = platform;
    }
    return this.socialAccountModel.find(query).exec();
  }

  async getActiveAccount(userId: string, platform: string): Promise<SocialAccount | null> {
    return this.socialAccountModel.findOne({ userId, platform, isActive: true }).exec();
  }

  async disconnectAccount(userId: string, platform: string): Promise<boolean> {
    const result = await this.socialAccountModel.updateOne(
      { userId, platform },
      { isActive: false },
    );
    return result.modifiedCount > 0;
  }

  async postToTikTok(videoUrl: string, caption: string, hashtags: string[]): Promise<SocialPostResult> {
    const tiktokConfig = {
      clientKey: this.configService.get('social.tiktok.clientKey'),
      clientSecret: this.configService.get('social.tiktok.clientSecret'),
      redirectUri: this.configService.get('social.tiktok.redirectUri'),
    };

    this.logger.log('TikTok posting - this is a stub implementation');
    this.logger.log(`Would post to TikTok: ${caption.substring(0, 50)}...`);

    return {
      success: true,
      postId: `tiktok_stub_${Date.now()}`,
      postUrl: `https://www.tiktok.com/@user/video/${Date.now()}`,
    };
  }

  async postToInstagram(videoUrl: string, caption: string, hashtags: string[]): Promise<SocialPostResult> {
    const instagramConfig = {
      clientId: this.configService.get('social.instagram.clientId'),
      clientSecret: this.configService.get('social.instagram.clientSecret'),
      redirectUri: this.configService.get('social.instagram.redirectUri'),
    };

    this.logger.log('Instagram posting - this is a stub implementation');
    this.logger.log(`Would post to Instagram: ${caption.substring(0, 50)}...`);

    return {
      success: true,
      postId: `instagram_stub_${Date.now()}`,
      postUrl: `https://www.instagram.com/p/${Date.now()}/`,
    };
  }

  async postToYouTube(videoUrl: string, title: string, description: string, hashtags: string[]): Promise<SocialPostResult> {
    const youtubeConfig = {
      clientId: this.configService.get('social.youtube.clientId'),
      clientSecret: this.configService.get('social.youtube.clientSecret'),
      redirectUri: this.configService.get('social.youtube.redirectUri'),
    };

    this.logger.log('YouTube posting - this is a stub implementation');
    this.logger.log(`Would post to YouTube: ${title.substring(0, 50)}...`);

    return {
      success: true,
      postId: `youtube_stub_${Date.now()}`,
      postUrl: `https://www.youtube.com/watch?v=${Date.now()}`,
    };
  }

  async getTikTokAuthUrl(): Promise<string> {
    const clientKey = this.configService.get('social.tiktok.clientKey');
    const redirectUri = this.configService.get('social.tiktok.redirectUri');
    return `https://www.tiktok.com/v2/oauth2/authorize?client_key=${clientKey}&redirect_uri=${encodeURIComponent(redirectUri!)}&response_type=code&scope=user.info.basic,video.upload`;
  }

  async getInstagramAuthUrl(): Promise<string> {
    const clientId = this.configService.get('social.instagram.clientId');
    const redirectUri = this.configService.get('social.instagram.redirectUri');
    return `https://api.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=user_profile,user_media&response_type=code`;
  }

  async getYouTubeAuthUrl(): Promise<string> {
    const clientId = this.configService.get('social.youtube.clientId');
    const redirectUri = this.configService.get('social.youtube.redirectUri');
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=https://www.googleapis.com/auth/youtube.upload&response_type=code`;
  }

  async exchangeTikTokCode(code: string): Promise<{ accessToken: string; refreshToken?: string; openId: string }> {
    this.logger.log('TikTok code exchange - stub');
    return {
      accessToken: `stub_token_${Date.now()}`,
      openId: `stub_openid_${Date.now()}`,
    };
  }

  async exchangeInstagramCode(code: string): Promise<{ accessToken: string; userId: string }> {
    this.logger.log('Instagram code exchange - stub');
    return {
      accessToken: `stub_token_${Date.now()}`,
      userId: `stub_userid_${Date.now()}`,
    };
  }

  async exchangeYouTubeCode(code: string): Promise<{ accessToken: string; refreshToken?: string }> {
    this.logger.log('YouTube code exchange - stub');
    return {
      accessToken: `stub_token_${Date.now()}`,
    };
  }

  async refreshTikTokToken(refreshToken: string): Promise<string> {
    this.logger.log('TikTok token refresh - stub');
    return `refreshed_token_${Date.now()}`;
  }

  async refreshInstagramToken(refreshToken: string): Promise<string> {
    this.logger.log('Instagram token refresh - stub');
    return `refreshed_token_${Date.now()}`;
  }

  async refreshYouTubeToken(refreshToken: string): Promise<string> {
    this.logger.log('YouTube token refresh - stub');
    return `refreshed_token_${Date.now()}`;
  }
}
