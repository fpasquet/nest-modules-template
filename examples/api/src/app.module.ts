import { Module } from '@nestjs/common';
import { NestCoreModule } from '@your-org/nest-core';
import { AppController } from './app.controller';

@Module({
  imports: [
    NestCoreModule.forRoot({
      isGlobal: true,
      enabled: true,
    }),
  ],
  controllers: [AppController],
})
export class AppModule {}
