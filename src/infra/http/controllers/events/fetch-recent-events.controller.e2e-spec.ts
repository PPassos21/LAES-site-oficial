import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { EventFactory } from "test/factory/make-event";
import { MemberFactory } from "test/factory/make-member";

describe("Fetch recent events (E2E)", () => {
  let app: INestApplication;
  let jwt: JwtService;
  let memberFactory: MemberFactory;
  let eventFactory: EventFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, EventFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    jwt = moduleRef.get(JwtService);
    memberFactory = moduleRef.get(MemberFactory);
    eventFactory = moduleRef.get(EventFactory);

    await app.init();
  });

  // Rota publica - não precisa de accessToken
  test("[GET] /events/recent", async () => {
    const user = await memberFactory.makePrismaMember();
    const accessToken = jwt.sign({ sub: user.id.toString() });

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Evento Mais Antigo",
      createdAt: new Date(2026, 0, 1),
    });

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Evento Mais Recente",
      createdAt: new Date(2026, 0, 15),
    });

    const response = await request(app.getHttpServer())
      .get("/events/recent")
      .set("Authorization", `Bearer ${accessToken}`)
      .send();

    expect(response.status).toBe(200);

    expect(response.body.events).toHaveLength(2);

    expect(response.body.events).toEqual([
      expect.objectContaining({
        title: "Evento Mais Recente",
      }),
      expect.objectContaining({
        title: "Evento Mais Antigo",
      }),
    ]);
  });
});
