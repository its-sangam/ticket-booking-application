// events/events.module.ts (top of file)
import { Module } from '@nestjs/common';
import { ListEventsUseCase } from '@/events/application/list-events.use-case';
import { EVENT_REPOSITORY } from '@/events/domain/event.repository';
import { PrismaEventRepository } from '@/events/infrastructure/prisma-event.repository';
import { EventsController } from '@/events/presentation/rest/events.controller';
import { GetEventDetailsUseCase } from './application/get-event-details.use-case';

@Module({
  controllers: [EventsController],
  providers: [
    GetEventDetailsUseCase,
    ListEventsUseCase,
    { provide: EVENT_REPOSITORY, useClass: PrismaEventRepository },
  ],
  exports: [],
})
export class EventsModule {}
