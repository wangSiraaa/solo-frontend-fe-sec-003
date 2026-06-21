import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeclarationController } from './declaration.controller';
import { DeclarationService } from './declaration.service';
import { Declaration } from './entities/declaration.entity';
import { DeclarationItem } from './entities/declaration-item.entity';
import { DeclarationVersionDiff } from './entities/declaration-version-diff.entity';
import { OrderModule } from '../order/order.module';
import { ClassificationModule } from '../classification/classification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Declaration, DeclarationItem, DeclarationVersionDiff]),
    OrderModule,
    ClassificationModule,
  ],
  controllers: [DeclarationController],
  providers: [DeclarationService],
  exports: [DeclarationService, TypeOrmModule],
})
export class DeclarationModule {}
