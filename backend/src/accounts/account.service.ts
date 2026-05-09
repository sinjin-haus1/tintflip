import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Account, AccountDocument } from './schemas/account.schema';
import { RegisterInput, LoginInput } from './account.resolver';

@Injectable()
export class AccountService {
  constructor(
    @InjectModel(Account.name) private accountModel: Model<AccountDocument>,
    private jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<{ token: string; account: Account }> {
    const existingAccount = await this.accountModel.findOne({ email: input.email });
    if (existingAccount) {
      throw new ConflictException('Account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);
    const account = new this.accountModel({
      ...input,
      password: hashedPassword,
      connectedPlatforms: [],
    });

    await account.save();

    const token = this.generateToken(account);
    return { token, account };
  }

  async login(input: LoginInput): Promise<{ token: string; account: Account }> {
    const account = await this.accountModel.findOne({ email: input.email });
    if (!account) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(input.password, account.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(account);
    return { token, account };
  }

  async findById(id: string): Promise<Account | null> {
    return this.accountModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<Account | null> {
    return this.accountModel.findOne({ email }).exec();
  }

  async connectPlatform(accountId: string, platform: string, platformUserId: string): Promise<Account> {
    const account = await this.accountModel.findById(accountId);
    if (!account) {
      throw new UnauthorizedException('Account not found');
    }

    const platformKey = `${platform}_${platformUserId}`;
    if (!account.connectedPlatforms.includes(platformKey)) {
      account.connectedPlatforms.push(platformKey);
      await account.save();
    }

    return account;
  }

  async disconnectPlatform(accountId: string, platform: string): Promise<Account> {
    const account = await this.accountModel.findById(accountId);
    if (!account) {
      throw new UnauthorizedException('Account not found');
    }

    account.connectedPlatforms = account.connectedPlatforms.filter(p => !p.startsWith(platform));
    await account.save();

    return account;
  }

  async getAccount(accountId: string): Promise<Account> {
    const account = await this.accountModel.findById(accountId);
    if (!account) {
      throw new UnauthorizedException('Account not found');
    }
    return account;
  }

  async updateProfile(accountId: string, businessName: string): Promise<Account> {
    const account = await this.accountModel.findByIdAndUpdate(
      accountId,
      { businessName },
      { new: true },
    );
    if (!account) {
      throw new UnauthorizedException('Account not found');
    }
    return account;
  }

  async validateToken(token: string): Promise<Account | null> {
    try {
      const payload = this.jwtService.verify(token);
      return this.findById(payload.sub);
    } catch {
      return null;
    }
  }

  private generateToken(account: AccountDocument): string {
    return this.jwtService.sign({
      sub: account._id.toString(),
      email: account.email,
    });
  }
}
