import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { CURRENCIES, EVENT_STATUSES } from '@/events/domain/event';
import type { Currency, EventStatus } from '@/events/domain/event';

export class CreateEventDto {
  @ApiProperty({ example: 'ROCK-2027' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Rock Night' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '2027-03-20T12:00:00.000Z' })
  @IsISO8601()
  eventDate: string;

  @ApiPropertyOptional({ example: 'Kathmandu' })
  @IsOptional()
  @IsString()
  venue?: string;

  @ApiPropertyOptional({ enum: [...CURRENCIES], default: 'USD' })
  @IsOptional()
  @IsIn(CURRENCIES)
  currency?: Currency;
}

export class TicketPriceDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  catalogueId: string;

  @ApiProperty({ example: 1500 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  amount: number;
}

export class SetTicketPricesDto {
  @ApiProperty({ type: [TicketPriceDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => TicketPriceDto)
  prices: TicketPriceDto[];
}

export class ChangeStatusDto {
  @ApiProperty({ enum: [...EVENT_STATUSES] })
  @IsIn(EVENT_STATUSES)
  status: EventStatus;
}

export class ListEventsDto {
  @ApiPropertyOptional({ enum: [...EVENT_STATUSES] })
  @IsOptional()
  @IsIn(EVENT_STATUSES)
  status?: EventStatus;
}
