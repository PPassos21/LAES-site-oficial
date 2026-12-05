import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { EventFactory } from "test/factory/make-event";
import { MemberFactory } from "test/factory/make-member";
import { AttachmentFactory } from "test/factory/make-attachment";
import { EventAttachmentFactory } from "test/factory/make-event-attachment";
import { Slug } from "@domain/portal/enterprise/entities/value-objects/slug";

describe("Get event by slug (E2E)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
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
    prisma = moduleRef.get(PrismaService);
    jwt = moduleRef.get(JwtService);
    memberFactory = moduleRef.get(MemberFactory);
    eventFactory = moduleRef.get(EventFactory);
    attachmentFactory = moduleRef.get(AttachmentFactory);
    eventAttachmentFactory = moduleRef.get(EventAttachmentFactory);

    await app.init();
  });

    // Rota publica - não precisa de accessToken
  test("[GET] /events/slug/:slug", async () => {
    const user = await memberFactory.makePrismaMember();
    const accessToken = jwt.sign({ sub: user.id.toString() });

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "An awesome event",
      slug: Slug.create("an-awesome-event")
    });

    const attachment = await attachmentFactory.makePrismaAttachment({
      title: "Event cover",
    });

    await eventAttachmentFactory.makePrismaEventAttachment({
      attachmentId: attachment.id,
      eventId: event.id,
      isMain: true,
    });

    const response = await request(app.getHttpServer())
      .get(`/events/slug/an-awesome-event`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send();



    expect(response.status).toBe(200);

    expect(response.body.event).toEqual(
      expect.objectContaining({
        title: "An awesome event",
        slug: "an-awesome-event",
        attachments: expect.arrayContaining([
          expect.objectContaining({
            title: "Event cover",
            isMain: true,
          }),
        ]),
      }),
    );

    const eventOnDatabase = await prisma.event.findFirst({
      where: {
        title: "An awesome event",
      },
    });

    expect(eventOnDatabase).toBeTruthy();
  });
});
