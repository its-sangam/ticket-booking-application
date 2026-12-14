import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class StartBookingDto {
  @ApiProperty({ format: 'uuid', description: 'TicketPricing id' })
  @IsUUID()
  tier: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  @Max(10)
  pax: number;
}

export class ConfirmBookingDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  holdId: string;

  @ApiProperty()
  @IsString()
  @Length(2, 100)
  fullName: string;

  @ApiProperty()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email: string;

  @ApiProperty({ example: '+9779812345678' })
  @Matches(/^\+?[0-9]{7,15}$/)
  phone: string;

  @ApiProperty()
  @IsString()
  @Length(3, 200)
  address: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(0, 300)
  remarks?: string;
}
