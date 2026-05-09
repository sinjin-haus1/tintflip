import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tint, TintDocument, TintStatus, TintStyle, AspectRatio } from './schemas/tint.schema';

export interface CreateTintInput {
  userId: string;
  businessName: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  vehicleInfo: string;
  tintStyle: TintStyle;
  aspectRatio: AspectRatio;
}

export interface UpdateTintStatusInput {
  status: TintStatus;
}

@Injectable()
export class TintService {
  constructor(
    @InjectModel(Tint.name) private tintModel: Model<TintDocument>,
  ) {}

  async create(input: CreateTintInput): Promise<Tint> {
    const tint = new this.tintModel({
      ...input,
      status: TintStatus.PENDING,
    });
    return tint.save();
  }

  async findById(id: string): Promise<Tint | null> {
    return this.tintModel.findById(id).exec();
  }

  async findByUserId(userId: string): Promise<Tint[]> {
    return this.tintModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findPendingTints(): Promise<Tint[]> {
    return this.tintModel
      .find({ status: TintStatus.PENDING })
      .sort({ createdAt: 1 })
      .exec();
  }

  async updateStatus(id: string, status: TintStatus): Promise<Tint> {
    const tint = await this.tintModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).exec();

    if (!tint) {
      throw new NotFoundException(`Tint with ID ${id} not found`);
    }

    return tint;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.tintModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }

  async getStatistics(userId: string): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
  }> {
    const stats = await this.tintModel.aggregate([
      { $match: { userId: userId as any } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result = {
      total: 0,
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
    };

    stats.forEach((s: any) => {
      result[s._id as TintStatus] = s.count;
      result.total += s.count;
    });

    return result;
  }
}
