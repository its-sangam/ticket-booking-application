import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class CheckAvailabilityDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'TicketPricing id' })
  @IsOptional()
  @IsUUID()
  tier?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  pax?: number;
}
