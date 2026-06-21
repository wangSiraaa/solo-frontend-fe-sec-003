import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber, ValidateNested, IsObject, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ReturnReasonDto {
  @ApiProperty()
  @IsString()
  code: string;

  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  field?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  suggestion?: string;
}

export class CreateReceiptDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  declarationId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  declarationNo: string;

  @ApiProperty()
  @IsNumber()
  declarationVersion: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  receiptNo: string;

  @ApiProperty({ enum: ['accepted', 'returned', 'cleared', 'inspection'] })
  @IsEnum(['accepted', 'returned', 'cleared', 'inspection'])
  status: 'accepted' | 'returned' | 'cleared' | 'inspection';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  customsOffice?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  customsOfficer?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  receiptDate?: Date;

  @ApiProperty({ type: [ReturnReasonDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReturnReasonDto)
  returnReasons?: ReturnReasonDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  totalReturnedItems?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  totalClearedItems?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  rawReceipt?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryReceiptDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarationId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarationNo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  receiptNo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  page?: number;

  @ApiProperty({ required: false, default: 20 })
  @IsOptional()
  pageSize?: number;
}
