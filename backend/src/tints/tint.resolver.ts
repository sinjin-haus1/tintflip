import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TintService } from './tint.service';
import { Tint, TintStyle, AspectRatio, TintStatus } from './schemas/tint.schema';
import { JwtAuthGuard } from '../accounts/jwt-auth.guard';

@InputType()
export class CreateTintInput {
  @Field()
  businessName: string;

  @Field()
  beforeImageUrl: string;

  @Field()
  afterImageUrl: string;

  @Field()
  vehicleInfo: string;

  @Field(() => TintStyle)
  tintStyle: TintStyle;

  @Field(() => AspectRatio)
  aspectRatio: AspectRatio;
}

@ObjectType()
export class TintStatistics {
  @Field()
  total: number;

  @Field()
  pending: number;

  @Field()
  processing: number;

  @Field()
  completed: number;

  @Field()
  failed: number;
}

@Resolver(() => Tint)
export class TintResolver {
  constructor(private readonly tintService: TintService) {}

  @Mutation(() => Tint)
  @UseGuards(JwtAuthGuard)
  async createTint(
    @Context() context: any,
    @Args('input') input: CreateTintInput,
  ): Promise<Tint> {
    const userId = context.req.user.sub;
    return this.tintService.create({ ...input, userId });
  }

  @Query(() => Tint)
  @UseGuards(JwtAuthGuard)
  async tint(
    @Args('id') id: string,
  ): Promise<Tint | null> {
    return this.tintService.findById(id);
  }

  @Query(() => [Tint])
  @UseGuards(JwtAuthGuard)
  async myTints(
    @Context() context: any,
  ): Promise<Tint[]> {
    const userId = context.req.user.sub;
    return this.tintService.findByUserId(userId);
  }

  @Query(() => [Tint])
  @UseGuards(JwtAuthGuard)
  async pendingTints(): Promise<Tint[]> {
    return this.tintService.findPendingTints();
  }

  @Mutation(() => Tint)
  @UseGuards(JwtAuthGuard)
  async updateTintStatus(
    @Args('id') id: string,
    @Args('status', { type: () => TintStatus }) status: TintStatus,
  ): Promise<Tint> {
    return this.tintService.updateStatus(id, status);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async deleteTint(
    @Args('id') id: string,
  ): Promise<boolean> {
    return this.tintService.delete(id);
  }

  @Query(() => TintStatistics)
  @UseGuards(JwtAuthGuard)
  async myTintStatistics(
    @Context() context: any,
  ): Promise<TintStatistics> {
    const userId = context.req.user.sub;
    return this.tintService.getStatistics(userId);
  }
}
