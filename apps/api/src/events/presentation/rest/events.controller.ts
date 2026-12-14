import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { GetEventDetailsUseCase } from '@/events/application/get-event-details.use-case';
import { ListEventsUseCase } from '@/events/application/list-events.use-case';
import { ListEventsDto, ListPublishedEventsDto } from './event.dto';
import {
  EventDetailResponseDto,
  EventSummaryResponseDto,
} from './event.response.dto';
import { EventStatus } from '@/generated/prisma/enums';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly getEvent: GetEventDetailsUseCase,
    private readonly listEvents: ListEventsUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List events' })
  @ApiOkResponse({ type: EventSummaryResponseDto, isArray: true })
  async list(
    @Query() query: ListEventsDto,
  ): Promise<EventSummaryResponseDto[]> {
    const events = await this.listEvents.execute(query);
    return events.map((e) => EventSummaryResponseDto.from(e));
  }

  @Get('published')
  @ApiOperation({ summary: 'List published events' })
  @ApiOkResponse({ type: EventSummaryResponseDto, isArray: true })
  async listPublishedEvents(
    @Query() query: ListPublishedEventsDto,
  ): Promise<EventSummaryResponseDto[]> {
    const events = await this.listEvents.execute({
      ...query,
      status: 'ongoing',
    });
    return events.map((e) => EventSummaryResponseDto.from(e));
  }

  @Get('published/:id')
  @ApiOperation({ summary: 'Get published event details' })
  @ApiOkResponse({ type: EventDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Event not found' })
  async getPublishedEventDetails(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EventDetailResponseDto> {
    const event = await this.getEvent.execute(id, {
      status: EventStatus.ongoing,
    });
    return EventDetailResponseDto.from(event);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an event' })
  @ApiOkResponse({ type: EventDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Event not found' })
  async get(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EventDetailResponseDto> {
    return EventDetailResponseDto.from(await this.getEvent.execute(id));
  }
}
