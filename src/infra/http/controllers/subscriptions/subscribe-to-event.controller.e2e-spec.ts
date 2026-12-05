import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { EventFactory } from "test/factory/make-event";
import { MemberFactory } from "test/factory/make-member";

describe("Subscribe to Event (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let eventFactory: EventFactory;
  let jwt: JwtService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, EventFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = app.get(MemberFactory);
    eventFactory = app.get(EventFactory);
    jwt = app.get(JwtService);
    prisma = app.get(PrismaService);

    await app.init();
  });

  //Rota publica - não precisa de accessToken
  test("[POST] /events/:eventId/registrations", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const response = await request(app.getHttpServer())
      .post(`/events/${event.id}/registrations`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "1234567890",
      });

    expect(response.status).toBe(201);

    const profileOnDatabase = await prisma.eventSubscription.findFirst({
      where: {
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "1234567890",
      },
    });

    expect(profileOnDatabase).toBeTruthy();
  });
});
