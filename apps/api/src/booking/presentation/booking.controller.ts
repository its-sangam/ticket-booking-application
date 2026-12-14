import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { isUUID } from 'class-validator';
import { CheckAvailabilityUseCase } from '../application/check-availability.use-case';
import { ConfirmBookingUseCase } from '../application/confirm-booking.use-case';
import { StartBookingUseCase } from '../application/start-booking.use-case';
import { CheckAvailabilityDto } from './availability.dto';
import { ConfirmBookingDto, StartBookingDto } from './booking.dto';

@ApiTags('Bookings')
@Controller('events/:eventId')
export class BookingController {
  constructor(
    private readonly availabilityUseCase: CheckAvailabilityUseCase,
    private readonly startBookingUseCase: StartBookingUseCase,
    private readonly confirmBookingUseCase: ConfirmBookingUseCase,
  ) {}

  @Get('availability')
  checkAvailability(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Query() query: CheckAvailabilityDto,
  ) {
    return this.availabilityUseCase.execute(eventId, query);
  }

  @Post('booking')
  @UseGuards(ThrottlerGuard)
  startBooking(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Body() dto: StartBookingDto,
  ) {
    return this.startBookingUseCase.execute(eventId, dto);
  }

  @Post('booking/confirm')
  @UseGuards(ThrottlerGuard)
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  confirmBooking(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Headers('idempotency-key') key: string,
    @Body() dto: ConfirmBookingDto,
  ) {
    if (!isUUID(key))
      throw new BadRequestException('Idempotency-Key must be a UUID');
    return this.confirmBookingUseCase.execute(eventId, key, dto);
  }
}
