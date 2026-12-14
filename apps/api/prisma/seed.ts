import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { Currency, EventStatus, PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({
    connectionString: process.env.DIRECT_DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

/**
 * Adds calendar months while preserving the day where possible.
 * Handles month-end dates correctly.
 */
function addMonths(date: Date, months: number): Date {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();

    const targetMonth = new Date(
        Date.UTC(year, month + months, 1),
    );

    const lastDay = new Date(
        Date.UTC(
            targetMonth.getUTCFullYear(),
            targetMonth.getUTCMonth() + 1,
            0,
        ),
    ).getUTCDate();

    return new Date(
        Date.UTC(
            targetMonth.getUTCFullYear(),
            targetMonth.getUTCMonth(),
            Math.min(day, lastDay),
            17,
            0,
            0,
            0,
        ),
    );
}

async function main() {
    console.log("Starting database seed...");

    // Ticket Catalog
    const catalogues = [
        {
            title: "VIP",
            abbreviation: "VIP",
        },
        {
            title: "Front Row",
            abbreviation: "FR",
        },
        {
            title: "General Admission",
            abbreviation: "GA",
        },
    ];

    const catalogue = await Promise.all(
        catalogues.map((catalogue) =>
            prisma.ticketCatalogue.upsert({
                where: {
                    abbreviation: catalogue.abbreviation,
                },
                update: {
                    title: catalogue.title,
                },
                create: catalogue,
            }),
        ),
    );

    // Event Data
    const eventDate = new Date();
    eventDate.setUTCMonth(eventDate.getUTCMonth() + 3);
    eventDate.setUTCHours(17, 0, 0, 0);

    const eventData = {
        code: 'IMF2027',
        title: "International Music Festival",
        description: "International Music Festival",
        eventDate,
        venue: "To be announced",
        currency: Currency.USD,
        status: EventStatus.ongoing
    };
    const pricing = [
        {
            abbreviation: "VIP",
            amount: "100.00",
            capacity: 100,
            sold: 0,
        },
        {
            abbreviation: "FR",
            amount: "50.00",
            capacity: 100,
            sold: 0,
        },
        {
            abbreviation: "GA",
            amount: "10.00",
            capacity: 100,
            sold: 0,
        },
    ];
    const event = await prisma.$transaction(async (tx) => {
        const event = await tx.events.upsert({
            where: {
                code: eventData.code,
            },
            update: eventData,
            create: eventData,
        });

        for (const item of pricing) {
            const catalogue = await tx.ticketCatalogue.findUniqueOrThrow({
                where: {
                    abbreviation: item.abbreviation,
                },
                select: {
                    id: true,
                },
            });

            await tx.ticketPricing.upsert({
                where: {
                    eventId_catalogueId: {
                        eventId: event.id,
                        catalogueId: catalogue.id,
                    },
                },
                update: {
                    amount: item.amount,
                    capacity: item.capacity,
                    sold: item.sold,
                },
                create: {
                    eventId: event.id,
                    catalogueId: catalogue.id,
                    amount: item.amount,
                    capacity: item.capacity,
                    sold: item.sold,
                },
            });
        }

        return event;
    });
    console.log("Database seeding completed!");
}

main()
    .catch((error) => {
        console.error("Database seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
