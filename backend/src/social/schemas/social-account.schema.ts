import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, ObjectId } from 'mongoose';
import { Field, ObjectType, ID } from '@nestjs/graphql';

export type SocialAccountDocument = SocialAccount & Document;

@ObjectType()
@Schema({ timestamps: true })
export class SocialAccount {
  @Field(() => ID)
  _id: ObjectId;

  @Field(() => ID)
  @Prop({ type: ObjectId, required: true })
  userId: ObjectId;

  @Field()
  @Prop({ required: true })
  platform: string;

  @Field()
  @Prop({ required: true })
  platformUserId: string;

  @Field()
  @Prop()
  accessToken: string;

  @Field()
  @Prop()
  refreshToken?: string;

  @Field({ nullable: true })
  @Prop()
  expiresAt?: Date;

  @Field({ nullable: true })
  @Prop()
  username?: string;

  @Field({ nullable: true })
  @Prop()
  displayName?: string;

  @Field({ nullable: true })
  @Prop()
  profileImageUrl?: string;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const SocialAccountSchema = SchemaFactory.createForClass(SocialAccount);
