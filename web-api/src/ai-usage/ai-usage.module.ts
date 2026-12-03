import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiUsageEntity } from './ai-usage.entity';
import { AiUsageService } from './ai-usage.service';

@Module({
  imports: [TypeOrmModule.forFeature([AiUsageEntity])],
  providers: [AiUsageService],
  exports: [AiUsageService]
})
export class AiUsageModule {}
