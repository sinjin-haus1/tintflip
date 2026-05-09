import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import * as yaml from 'js-yaml';
import * as fs from 'fs';
import * as path from 'path';

import { AccountsModule } from './accounts/account.module';
import { TintsModule } from './tints/tint.module';
import { VideosModule } from './videos/video.module';
import { SocialModule } from './social/social.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { TtsModule } from './tts/tts.module';
import { VideoGeneratorModule } from './video-generator/video-generator.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [() => {
        const configPath = path.join(__dirname, 'config.yaml');
        return yaml.load(fs.readFileSync(configPath, 'utf8')) as any;
      }],
      isGlobal: true,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: 'schema.gql',
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    MongooseModule.forRootAsync({
      useFactory: async () => {
        const configPath = path.join(__dirname, 'config.yaml');
        const config = yaml.load(fs.readFileSync(configPath, 'utf8')) as any;
        return {
          uri: config.database.mongo.uri,
          ...config.database.mongo.options,
        };
      },
    }),
    AccountsModule,
    TintsModule,
    VideosModule,
    SocialModule,
    CloudinaryModule,
    TtsModule,
    VideoGeneratorModule,
  ],
})
export class AppModule {}
