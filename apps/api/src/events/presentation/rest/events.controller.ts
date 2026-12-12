// events/presentation/rest/events.controller.ts
import {
  // Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  // Patch,
  // Post,
  // Put,
  Query,
} from '@nestjs/common';
import {
  // ApiConflictResponse,
  // ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  // ChangeEventStatusUseCase,
  // CreateEventUseCase,
  ListEventsUseCase,
  // SetTicketPricesUseCase,
} from '@/events/application/list-events.use-case';
import type { EventProps } from '../../domain/event';
import { ListEventsDto } from './event.dto';
import { GetEventDetailsUseCase } from '@/events/application/get-event-details.use-case';

const toResponse = ({ ticketPrices, ...event }: EventProps) => ({
  ...event,
  ticketPrices: ticketPrices.map(({ amountMinor, ...p }) => ({
    ...p,
    amount: amountMinor / 100,
  })),
});

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    // private readonly createEvent: CreateEventUseCase,
    private readonly getEvent: GetEventDetailsUseCase,
    private readonly listEvents: ListEventsUseCase,
    // private readonly setPrices: SetTicketPricesUseCase,
    // private readonly changeStatus: ChangeEventStatusUseCase,
  ) {}

  // @Post()
  // @ApiOperation({ summary: 'Create a draft event' })
  // @ApiConflictResponse({ description: 'Event code already exists' })
  // async create(@Body() dto: CreateEventDto) {
  //   return toResponse(await this.createEvent.execute({ ...dto, eventDate: new Date(dto.eventDate) }));
  // }

  @Get()
  @ApiOperation({ summary: 'List events' })
  async list(@Query() query: ListEventsDto) {
    return (await this.listEvents.execute(query.status)).map(toResponse);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an event' })
  async get(@Param('id', ParseUUIDPipe) id: string) {
    return toResponse(await this.getEvent.execute(id));
  }

  // @Put(':id/ticket-pricing')
  // @ApiOperation({ summary: 'Set ticket prices' })
  // async pricing(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SetTicketPricesDto) {
  //   const prices = dto.prices.map((p) => ({
  //     catalogueId: p.catalogueId,
  //     amountMinor: Math.round(p.amount * 100),
  //   }));
  //   return toResponse(await this.setPrices.execute(id, prices));
  // }

  // @Patch(':id/status')
  // @ApiOperation({ summary: 'Change event status' })
  // async status(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ChangeStatusDto) {
  //   return toResponse(await this.changeStatus.execute(id, dto.status));
  // }
}
