import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDate,
  IsIn,
  IsOptional,
  IsString
} from 'class-validator';
import { Type } from 'class-transformer';
import { EVENT_STATUSES } from '@/events/domain/event';
import type { EventStatus } from '@/events/domain/event';

export class ListPublishedEventsDto {
  @ApiPropertyOptional({  })
  @IsOptional()
  @IsString()
  venue?: string;

  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateFrom?: Date;

  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateTo?: Date;
}

export class ListEventsDto extends ListPublishedEventsDto {
  @ApiPropertyOptional({ enum: [...EVENT_STATUSES] })
  @IsOptional()
  @IsIn(EVENT_STATUSES)
  status?: EventStatus;
}