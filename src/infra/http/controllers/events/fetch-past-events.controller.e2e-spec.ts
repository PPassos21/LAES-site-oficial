import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { EventFactory } from "test/factory/make-event";
import { MemberFactory } from "test/factory/make-member";
import { AttachmentFactory } from "test/factory/make-attachment";
import { EventAttachmentFactory } from "test/factory/make-event-attachment";

describe("Fetch past events (E2E)", () => {
  let app: INestApplication;
  let jwt: JwtService;
  let memberFactory: MemberFactory;
  let eventFactory: EventFactory;
  let attachmentFactory: AttachmentFactory;
  let eventAttachmentFactory: EventAttachmentFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [
        MemberFactory,
        EventFactory,
        AttachmentFactory,
        EventAttachmentFactory,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    jwt = moduleRef.get(JwtService);
    memberFactory = moduleRef.get(MemberFactory);
    eventFactory = moduleRef.get(EventFactory);
    attachmentFactory = moduleRef.get(AttachmentFactory);
    eventAttachmentFactory = moduleRef.get(EventAttachmentFactory);

    await app.init();
  });

  // Rota publica - não precisa de accessToken
  test("[GET] /events/past", async () => {
    const user = await memberFactory.makePrismaMember();
    const accessToken = jwt.sign({ sub: user.id.toString() });

    const today = new Date();

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Evento Muito Antigo",
      startAt: new Date(today.getTime() - 1000 * 60 * 60 * 24 * 5),
    });

    const pastEvent2 = await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Evento Antigo Recente",
      startAt: new Date(today.getTime() - 1000 * 60 * 60 * 24 * 2),
    });

    const attachment = await attachmentFactory.makePrismaAttachment({
      title: "Capa do evento passado",
    });

    await eventAttachmentFactory.makePrismaEventAttachment({
      attachmentId: attachment.id,
      eventId: pastEvent2.id,
      isMain: true,
    });

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Evento Futuro",
      startAt: new Date(today.getTime() + 1000 * 60 * 60 * 24 * 5),
    });

    const response = await request(app.getHttpServer())
      .get("/events/past")
      .set("Authorization", `Bearer ${accessToken}`)
      .send();

    expect(response.status).toBe(200);

    expect(response.body.events).toHaveLength(2);

    expect(response.body.events).toEqual([
      expect.objectContaining({
        title: "Evento Antigo Recente",
        attachments: expect.arrayContaining([
          expect.objectContaining({
            title: "Capa do evento passado",
            isMain: true,
          }),
        ]),
      }),
      expect.objectContaining({
        title: "Evento Muito Antigo",
        attachments: [],
      }),
    ]);
  });
});