import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, ObjectId } from 'mongoose';
import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';

export type TintDocument = Tint & Document;

export enum TintStyle {
  CERAMIC = 'CERAMIC',
  CARBON = 'CARBON',
  METALLIC = 'METALLIC',
  HYBRID = 'HYBRID',
  FLIM = 'FLIM',
}

export enum AspectRatio {
  RATIO_9_16 = '9:16',
  RATIO_1_1 = '1:1',
  RATIO_16_9 = '16:9',
}

export enum TintStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

registerEnumType(TintStyle, { name: 'TintStyle' });
registerEnumType(AspectRatio, { name: 'AspectRatio' });
registerEnumType(TintStatus, { name: 'TintStatus' });

@ObjectType()
@Schema({ timestamps: true })
export class Tint {
  @Field(() => ID)
  _id: ObjectId;

  @Field(() => ID)
  @Prop({ type: ObjectId, required: true })
  userId: ObjectId;

  @Field()
  @Prop({ required: true })
  businessName: string;

  @Field()
  @Prop({ required: true })
  beforeImageUrl: string;

  @Field()
  @Prop({ required: true })
  afterImageUrl: string;

  @Field()
  @Prop({ required: true })
  vehicleInfo: string;

  @Field(() => TintStyle)
  @Prop({ type: String, enum: TintStyle, required: true })
  tintStyle: TintStyle;

  @Field(() => AspectRatio)
  @Prop({ type: String, enum: AspectRatio, required: true })
  aspectRatio: AspectRatio;

  @Field(() => TintStatus)
  @Prop({ type: String, enum: TintStatus, default: TintStatus.PENDING })
  status: TintStatus;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const TintSchema = SchemaFactory.createForClass(Tint);
