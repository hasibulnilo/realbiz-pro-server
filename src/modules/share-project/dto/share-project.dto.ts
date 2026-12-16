import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ShareProjectAssetDto {
  @IsString() url: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() altText?: string;
  @IsOptional() @IsString() fileType?: string;
  @IsOptional() @IsInt() sortOrder?: number;
}

export class CreateShareProjectDto {
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty() @IsInt() categoryId: number;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() location?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() thumbnailUrl?: string;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) totalInvestmentAmount: number;
  @ApiProperty() @Type(() => Number) @IsInt() @Min(1) totalShares: number;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) pricePerShare: number;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) minimumInvestment: number;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) expectedAnnualReturn?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() startDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() endDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsArray() images?: ShareProjectAssetDto[];
  @ApiProperty({ required: false }) @IsOptional() @IsArray() documents?: ShareProjectAssetDto[];
  @ApiProperty({ required: false }) @IsOptional() @IsString() creatorName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() creatorEmail?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() creatorPhone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() companyName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() userType?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() nidNumber?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() profession?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() designation?: string;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsNumber() memberCount?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() communityRegNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() communityPurpose?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() businessType?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() tradeLicenseNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() tinBinNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() websiteUrl?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() officeAddress?: string;
}

export class PublicCreateShareProjectDto {
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty() @IsInt() categoryId: number;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() location?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() thumbnailUrl?: string;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) totalInvestmentAmount: number;
  @ApiProperty() @Type(() => Number) @IsInt() @Min(1) totalShares: number;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) pricePerShare: number;
  @ApiProperty() @Type(() => Number) @IsNumber() @Min(0) minimumInvestment: number;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) expectedAnnualReturn?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() startDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsDateString() endDate?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsArray() images?: ShareProjectAssetDto[];
  @ApiProperty({ required: false }) @IsOptional() @IsArray() documents?: ShareProjectAssetDto[];
  @ApiProperty() @IsString() @IsNotEmpty() creatorName: string;
  @ApiProperty() @IsString() @IsNotEmpty() creatorEmail: string;
  @ApiProperty() @IsString() @IsNotEmpty() creatorPhone: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() creatorPassword?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() companyName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() userType?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() nidNumber?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() profession?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() designation?: string;
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) @IsNumber() memberCount?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() communityRegNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() communityPurpose?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() businessType?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() tradeLicenseNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() tinBinNo?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() websiteUrl?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() officeAddress?: string;
}

export class PublicInvestmentRequestDto {
  @ApiProperty() @IsString() @IsNotEmpty() projectUuid: string;
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty() @IsString() @IsNotEmpty() email: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() password?: string;
  @ApiProperty() @IsString() @IsNotEmpty() phone: string;
  @ApiProperty() @Type(() => Number) @IsInt() @Min(1) quantity: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() investorType?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() organizationName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() organizationLocation?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() organizationPhone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() representativePhone?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() tradeLicenseNumber?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() organizationRepresentativeName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() organizationDesignation?: string;
}

export class UpdateShareProjectDto extends CreateShareProjectDto {}

export class RejectShareProjectDto {
  @ApiProperty() @IsString() @IsNotEmpty() reason: string;
}

export class CreateShareProjectCategoryDto {
  @ApiProperty() @IsString() @IsNotEmpty() code: string;
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() isActive?: boolean;
}

export class UpdateShareProjectCategoryDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() code?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() isActive?: boolean;
}

export class RecordProjectViewDto {
  @ApiProperty({ required: false }) @IsOptional() @Type(() => Number) viewerId?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() visitorKey?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() viewerName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() viewerEmail?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() viewerPhone?: string;
}

export class ToggleOwnerLeadPermitDto {
  @ApiProperty() @IsBoolean() allowOwnerLeadView: boolean;
}
