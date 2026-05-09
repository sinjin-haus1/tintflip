import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, ObjectId } from 'mongoose';
import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';

export type VideoDocument = Video & Document;

export enum VideoPlatform {
  TIKTOK = 'tiktok',
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube',
}

export enum VideoStatus {
  GENERATED = 'generated',
  POSTED = 'posted',
  FAILED = 'failed',
}

registerEnumType(VideoPlatform, { name: 'VideoPlatform' });
registerEnumType(VideoStatus, { name: 'VideoStatus' });

@ObjectType()
@Schema({ timestamps: true })
export class Video {
  @Field(() => ID)
  _id: ObjectId;

  @Field(() => ID)
  @Prop({ type: ObjectId, required: true })
  tintId: ObjectId;

  @Field()
  @Prop({ required: true })
  outputUrl: string;

  @Field(() => VideoPlatform)
  @Prop({ type: String, enum: VideoPlatform, required: true })
  platform: VideoPlatform;

  @Field(() => VideoStatus)
  @Prop({ type: String, enum: VideoStatus, default: VideoStatus.GENERATED })
  status: VideoStatus;

  @Field()
  @Prop()
  thumbnailUrl?: string;

  @Field()
  @Prop()
  duration?: number;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
