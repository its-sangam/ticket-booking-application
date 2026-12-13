import { ApiProperty } from '@nestjs/swagger';
import { CURRENCIES, EVENT_STATUSES } from '@/events/domain/event';
import type { Currency, EventProps, EventStatus } from '@/events/domain/event';

export class TicketPriceResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  catalogueId: string;

  @ApiProperty({ example: 1500 })
  amount: number;
}

export class EventSummaryResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'CODE' })
  code: string;

  @ApiProperty({ example: 'Music Concert' })
  title: string;

  @ApiProperty({ type: String, format: 'date-time' })
  eventDate: Date;

  @ApiProperty({ example: 'LA   ' })
  venue: string;

  @ApiProperty({ enum: [...CURRENCIES] })
  currency: Currency;

  @ApiProperty({ enum: [...EVENT_STATUSES] })
  status: EventStatus;

  @ApiProperty({ type: Number, nullable: true, example: 500 })
  startingPrice: number | null;

  static from(event: EventProps): EventSummaryResponseDto {
    const amounts = event.ticketPrices.map((p) => p.amountMinor);
    return {
      id: event.id,
      code: event.code,
      title: event.title,
      eventDate: event.eventDate,
      venue: event.venue,
      currency: event.currency,
      status: event.status,
      startingPrice: amounts.length ? Math.min(...amounts) / 100 : null,
    };
  }
}

export class EventDetailResponseDto extends EventSummaryResponseDto {
  @ApiProperty({ type: String, nullable: true })
  description: string | null;

  @ApiProperty({ type: [TicketPriceResponseDto] })
  ticketPrices: TicketPriceResponseDto[];

  static from(event: EventProps): EventDetailResponseDto {
    return {
      ...EventSummaryResponseDto.from(event),
      description: event.description,
      ticketPrices: event.ticketPrices.map((p) => ({
        id: p.id,
        catalogueId: p.catalogueId,
        amount: p.amountMinor / 100,
      })),
    };
  }
}