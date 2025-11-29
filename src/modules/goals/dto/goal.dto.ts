import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsISO8601,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GoalDto {
  @ApiProperty({ example: 'title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'description' })
  @IsString()
  description: string;

  @ApiProperty({
    type: String,
    description: 'ISO Date',
    example: '2024-03-20T15:30:00.000Z',
  })
  @IsISO8601()
  deadline: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isPublic: boolean;

  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  parentId?: string | null;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber() 
  order: number;

  @ApiPropertyOptional({ example: 'publicId' })
  @IsOptional()
  @IsString()
  publicId?: string;
}
