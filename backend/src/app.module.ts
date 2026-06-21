import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderModule } from './modules/order/order.module';
import { ClassificationModule } from './modules/classification/classification.module';
import { DeclarationModule } from './modules/declaration/declaration.module';
import { ReceiptModule } from './modules/receipt/receipt.module';
import { TraceModule } from './modules/trace/trace.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/customs_declaration',
    ),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
      username: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
      database: process.env.POSTGRES_DB || 'customs_declaration',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: false,
    }),
    OrderModule,
    ClassificationModule,
    DeclarationModule,
    ReceiptModule,
    TraceModule,
  ],
})
export class AppModule {}
