import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { CheckAvailabilityUseCase } from './application/check-availability.use-case';
import { ConfirmBookingUseCase } from './application/confirm-booking.use-case';
import { StartBookingUseCase } from './application/start-booking.use-case';
import { BOOKING_REPOSITORY } from './domain/booking.repository';
import { SLOT_STORE } from './domain/slots';
import { PrismaBookingRepository } from './infrastructure/prisma-booking.repository';
import { RedisSlotsStore } from './infrastructure/redis-slots';
import { BookingController } from './presentation/booking.controller';
import { PaymentModule } from '@/payment/payment.module';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }])],
  controllers: [BookingController],
  providers: [
    CheckAvailabilityUseCase,
    StartBookingUseCase,
    ConfirmBookingUseCase,
    { provide: BOOKING_REPOSITORY, useClass: PrismaBookingRepository },
    { provide: SLOT_STORE, useClass: RedisSlotsStore },
  ],
})
export class BookingModule {}
