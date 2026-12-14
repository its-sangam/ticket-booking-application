# Ticket Booking Application

## Technology Stack

### Backend
- Node.js
- NestJS
- Prisma ORM
- PostgreSQL
- PgBouncer (Database Connection Pooling)
- Redis (In-Memory Storage and Caching)

### Frontend
- React.js with TypeScript
- TanStack Router
- TanStack Query

## Prerequisites

Before running the application, ensure the following tools are installed:

- Node.js (LTS version)
- Docker
- Docker Compose
- A modern web browser
- A code editor (e.g., VS Code)

## Deployment Strategy for Scalability and High Availability

Assuming the application is deployed on AWS, we can achieve scalability and high availability using the following approach.

### 1. Frontend

The frontend build files can be stored in **Amazon S3** and served through **Amazon CloudFront**.

This allows users from different geographical locations to access the application with low latency through CloudFront's global edge locations.

We can use a pay-as-you-go pricing model to optimize costs based on actual traffic and usage, avoiding unnecessary expenses during periods of low traffic.

### 2. Backend

The backend application is built using Node.js and NestJS.

Although the application is not currently Dockerized during the development phase, we can use multiple EC2 instances distributed across different Availability Zones (AZs) within the same AWS region to achieve high availability.

The backend EC2 instances can be placed behind an **Application Load Balancer (ALB)**, allowing us to distribute incoming requests across multiple instances and implement horizontal scaling.

We can also prepare pre-baked Amazon Machine Images (AMIs) containing the necessary application setup and dependencies. This will help launch new instances quickly during sudden traffic spikes.

Additionally, we can configure **AWS WAF** to protect the application from malicious traffic and unnecessary API requests.

### 3. Database

For the production environment, we can introduce a primary database and a secondary read-only database.

This will help distribute database workloads by separating read and write operations. It will also provide a foundation for implementing **CQRS (Command Query Responsibility Segregation)** in the future, if required.

PgBouncer can be used to manage database connections efficiently and reduce the overhead of establishing multiple database connections.

### 4. Caching and API Performance

One of the most important factors in a ticket booking application is API response time, particularly for frequently accessed endpoints.

We have implemented Redis for in-memory storage and caching. The most critical API endpoint, **slot availability**, is handled through Redis caching.

This helps provide faster responses to users while reducing the number of database queries and overall database load.

As a result, the application can handle more concurrent requests efficiently.