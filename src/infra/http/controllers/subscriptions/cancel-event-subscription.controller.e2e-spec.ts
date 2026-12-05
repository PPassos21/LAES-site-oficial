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

describe("Cancel Event Subscription (E2E)", () => {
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

  test("[DELETE] /subscriptions/:subscriptionId", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const subscription = await subscriptionFactory.makePrismaSubscription({
      eventId: event.id,
    });

    const response = await request(app.getHttpServer())
      .delete(`/subscriptions/${subscription.id}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(204);

    const subscriptionOnDatabase = await prisma.eventSubscription.findUnique({
      where: {
        id: subscription.id.toString(),
      },
    });

    expect(subscriptionOnDatabase).toBeNull();
  });
});
