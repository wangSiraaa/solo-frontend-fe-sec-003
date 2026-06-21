import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsBoolean,
  IsObject,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class DeclarationElementDto {
  @ApiProperty()
  @IsString()
  key: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  value: string;
}

class CreateDeclarationItemDto {
  @ApiProperty()
  @IsNumber()
  lineNo: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productSku: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productName: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  productNameEn?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  hsCode: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  hsCodeDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  classificationId?: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unit1?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  quantity2?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unit2?: string;

  @ApiProperty()
  @IsNumber()
  unitPrice: number;

  @ApiProperty()
  @IsNumber()
  totalPrice: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  originCountry?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  grossWeight?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  netWeight?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  specification?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  usage?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  restrictedReason?: string;

  @ApiProperty({ type: [DeclarationElementDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeclarationElementDto)
  declarationElements?: DeclarationElementDto[];
}

export class CreateDeclarationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderNo: string;

  @ApiProperty({ required: false, default: 'E' })
  @IsOptional()
  @IsEnum(['I', 'E'])
  ieFlag?: 'I' | 'E';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarantCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarantName?: string;

  @ApiProperty({ required: false, default: '9610' })
  @IsOptional()
  @IsString()
  tradeMode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  customsCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  portCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transportMode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  destinationCountry?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ type: [CreateDeclarationItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDeclarationItemDto)
  items: CreateDeclarationItemDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class UpdateDeclarationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarantCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarantName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  customsCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  portCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transportMode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ type: [CreateDeclarationItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDeclarationItemDto)
  items?: CreateDeclarationItemDto[];
}

export class RedeclareDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  differenceNote: string;

  @ApiProperty()
  @IsEnum(['redeclare', 'correction', 'supplement', 'other'])
  reasonType: 'redeclare' | 'correction' | 'supplement' | 'other';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  createdBy?: string;

  @ApiProperty({ type: CreateDeclarationItemDto, required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDeclarationItemDto)
  items?: CreateDeclarationItemDto[];
}

export class SubmitDeclarationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  submittedBy: string;
}

export class QueryDeclarationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarationNo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  orderId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declarationType?: string;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  page?: number;

  @ApiProperty({ required: false, default: 20 })
  @IsOptional()
  pageSize?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  endDate?: string;
}

export class GenerateFromOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  createdBy?: string;
}
