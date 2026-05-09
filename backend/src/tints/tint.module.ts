import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tint, TintSchema } from './schemas/tint.schema';
import { TintService } from './tint.service';
import { TintResolver } from './tint.resolver';
import { AccountsModule } from '../accounts/account.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tint.name, schema: TintSchema }]),
    AccountsModule,
  ],
  providers: [TintService, TintResolver],
  exports: [TintService],
})
export class TintsModule {}
