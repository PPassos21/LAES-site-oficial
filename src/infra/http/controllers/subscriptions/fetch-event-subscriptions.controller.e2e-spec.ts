import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { EventFactory } from "test/factory/make-event";
import { SubscriptionFactory } from "test/factory/make-event-subscription";
import { MemberFactory } from "test/factory/make-member";
import request from "supertest";
import { PrismaService } from "@infra/database/prisma/prisma.service";

let app: INestApplication;
let memberFactory: MemberFactory;
let jwt: JwtService;
let eventFactory: EventFactory;
let subscriptionFactory: SubscriptionFactory;
let prisma: PrismaService;

describe("Fetch Event Subscriptions (E2E)", () => {
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, EventFactory, SubscriptionFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = app.get(MemberFactory);
    jwt = app.get(JwtService);
    eventFactory = app.get(EventFactory);
    subscriptionFactory = app.get(SubscriptionFactory);
    prisma = app.get(PrismaService);

    await app.init();
  });

  test("[GET] /events/:eventId/subscriptions", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    await subscriptionFactory.makePrismaSubscription({
      eventId: event.id,
      name: "Subscription 1",
      email: "subscription1@example.com",
      phone: "1234567890",
    });

    await subscriptionFactory.makePrismaSubscription({
      eventId: event.id,
      name: "Subscription 2",
      email: "subscription2@example.com",
      phone: "0987654321",
    });

    const response = await request(app.getHttpServer())
      .get(`/events/${event.id}/subscriptions?page=1`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);

    const subscriptionsOnDatabase = await prisma.eventSubscription.findMany({
      where: {
        eventId: event.id.toString(),
      },
    });

    expect(subscriptionsOnDatabase).toHaveLength(2);
  });
});
