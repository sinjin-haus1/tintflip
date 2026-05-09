import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument, VideoPlatform, VideoStatus } from './schemas/video.schema';

export interface CreateVideoInput {
  tintId: string;
  outputUrl: string;
  platform: VideoPlatform;
  thumbnailUrl?: string;
  duration?: number;
}

@Injectable()
export class VideoService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
  ) {}

  async create(input: CreateVideoInput): Promise<Video> {
    const video = new this.videoModel({
      ...input,
      status: VideoStatus.GENERATED,
    });
    return video.save();
  }

  async findById(id: string): Promise<Video | null> {
    return this.videoModel.findById(id).exec();
  }

  async findByTintId(tintId: string): Promise<Video[]> {
    return this.videoModel
      .find({ tintId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByUserId(userId: string): Promise<Video[]> {
    return this.videoModel
      .aggregate([
        {
          $lookup: {
            from: 'tints',
            localField: 'tintId',
            foreignField: '_id',
            as: 'tint',
          },
        },
        {
          $unwind: '$tint',
        },
        {
          $match: { 'tint.userId': userId as any },
        },
        {
          $sort: { createdAt: -1 },
        },
      ])
      .exec();
  }

  async findByPlatform(platform: VideoPlatform): Promise<Video[]> {
    return this.videoModel
      .find({ platform })
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateStatus(id: string, status: VideoStatus): Promise<Video> {
    const video = await this.videoModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).exec();

    if (!video) {
      throw new NotFoundException(`Video with ID ${id} not found`);
    }

    return video;
  }

  async markAsPosted(id: string): Promise<Video> {
    return this.updateStatus(id, VideoStatus.POSTED);
  }

  async markAsFailed(id: string): Promise<Video> {
    return this.updateStatus(id, VideoStatus.FAILED);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.videoModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }

  async getVideoStats(userId: string): Promise<{
    total: number;
    generated: number;
    posted: number;
    failed: number;
    byPlatform: Record<string, number>;
  }> {
    const videos = await this.findByUserId(userId);

    const result = {
      total: videos.length,
      generated: 0,
      posted: 0,
      failed: 0,
      byPlatform: {} as Record<string, number>,
    };

    videos.forEach((v: any) => {
      result[v.status as VideoStatus]++;
      result.byPlatform[v.platform as VideoPlatform] =
        (result.byPlatform[v.platform as VideoPlatform] || 0) + 1;
    });

    return result;
  }
}
