import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsArray, ValidateNested, IsObject } from 'class-validator';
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

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

export class CreateClassificationDto {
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
  unit1?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unit2?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  restrictedReason?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  restrictedType?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  requiresLicense?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  licenseType?: string;

  @ApiProperty({ type: [DeclarationElementDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeclarationElementDto)
  declarationElements?: DeclarationElementDto[];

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

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  originCountry?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class UpdateClassificationDto extends CreateClassificationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  updatedBy?: string;
}

export class QueryClassificationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  productSku?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  productName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  hsCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;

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

export class CheckRestrictedDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  skus: string[];
}

export class RestrictedCheckResult {
  sku: string;
  productName: string;
  isRestricted: boolean;
  restrictedReason?: string;
  restrictedType?: string;
  requiresLicense?: boolean;
  licenseType?: string;
}
