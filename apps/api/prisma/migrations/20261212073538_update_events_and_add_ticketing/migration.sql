/*
  Warnings:

  - You are about to drop the column `created_at` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `date` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `time` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `events` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[code]` on the table `events` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `events` table without a default value. This is not possible if the table is not empty.
  - Added the required column `eventDate` to the `events` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `events` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('NPR', 'USD', 'INR', 'EUR', 'GBP');

-- AlterTable
ALTER TABLE "events" DROP COLUMN "created_at",
DROP COLUMN "date",
DROP COLUMN "time",
DROP COLUMN "updated_at",
ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "currency" "Currency" NOT NULL DEFAULT 'USD',
ADD COLUMN     "eventDate" TIMESTAMPTZ(3) NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "venue" TEXT NOT NULL DEFAULT 'To be announced';

-- CreateTable
CREATE TABLE "ticket_catalogue" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "abbreviation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ticket_catalogue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_pricing" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "catalogueId" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ticket_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ticket_catalogue_abbreviation_key" ON "ticket_catalogue"("abbreviation");

-- CreateIndex
CREATE INDEX "ticket_pricing_eventId_idx" ON "ticket_pricing"("eventId");

-- CreateIndex
CREATE INDEX "ticket_pricing_catalogueId_idx" ON "ticket_pricing"("catalogueId");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_pricing_eventId_catalogueId_key" ON "ticket_pricing"("eventId", "catalogueId");

-- CreateIndex
CREATE UNIQUE INDEX "events_code_key" ON "events"("code");

-- CreateIndex
CREATE INDEX "events_eventDate_idx" ON "events"("eventDate");

-- CreateIndex
CREATE INDEX "events_status_idx" ON "events"("status");

-- AddForeignKey
ALTER TABLE "ticket_pricing" ADD CONSTRAINT "ticket_pricing_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_pricing" ADD CONSTRAINT "ticket_pricing_catalogueId_fkey" FOREIGN KEY ("catalogueId") REFERENCES "ticket_catalogue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
