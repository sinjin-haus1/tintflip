import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AccountService } from './account.service';
import { Account } from './schemas/account.schema';
import { JwtAuthGuard } from './jwt-auth.guard';

@InputType()
export class RegisterInput {
  @Field()
  email: string;

  @Field()
  password: string;

  @Field()
  businessName: string;
}

@InputType()
export class LoginInput {
  @Field()
  email: string;

  @Field()
  password: string;
}

@ObjectType()
export class AuthPayload {
  @Field()
  token: string;

  @Field(() => Account)
  account: Account;
}

@ObjectType()
export class AccountProfile {
  @Field(() => ID)
  _id: string;

  @Field()
  email: string;

  @Field()
  businessName: string;

  @Field(() => [String])
  connectedPlatforms: string[];
}

@Resolver(() => Account)
export class AccountResolver {
  constructor(private readonly accountService: AccountService) {}

  @Mutation(() => AuthPayload)
  async register(@Args('input') input: RegisterInput): Promise<AuthPayload> {
    return this.accountService.register(input);
  }

  @Mutation(() => AuthPayload)
  async login(@Args('input') input: LoginInput): Promise<AuthPayload> {
    return this.accountService.login(input);
  }

  @Query(() => AccountProfile)
  @UseGuards(JwtAuthGuard)
  async me(@Context() context: any): Promise<AccountProfile> {
    const account = await this.accountService.getAccount(context.req.user.sub);
    return {
      _id: account._id.toString(),
      email: account.email,
      businessName: account.businessName,
      connectedPlatforms: account.connectedPlatforms,
    };
  }

  @Mutation(() => Account)
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Context() context: any,
    @Args('businessName') businessName: string,
  ): Promise<Account> {
    return this.accountService.updateProfile(context.req.user.sub, businessName);
  }

  @Mutation(() => Account)
  @UseGuards(JwtAuthGuard)
  async connectPlatform(
    @Context() context: any,
    @Args('platform') platform: string,
    @Args('platformUserId') platformUserId: string,
  ): Promise<Account> {
    return this.accountService.connectPlatform(context.req.user.sub, platform, platformUserId);
  }

  @Mutation(() => Account)
  @UseGuards(JwtAuthGuard)
  async disconnectPlatform(
    @Context() context: any,
    @Args('platform') platform: string,
  ): Promise<Account> {
    return this.accountService.disconnectPlatform(context.req.user.sub, platform);
  }
}
