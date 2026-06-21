import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassificationController } from './classification.controller';
import { ClassificationService } from './classification.service';
import { ProductClassification } from './entities/product-classification.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProductClassification])],
  controllers: [ClassificationController],
  providers: [ClassificationService],
  exports: [ClassificationService, TypeOrmModule],
})
export class ClassificationModule {}
