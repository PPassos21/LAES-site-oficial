import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AttachmentFactory } from "test/factory/make-attachment";
import { EventFactory } from "test/factory/make-event";
import { EventAttachmentFactory } from "test/factory/make-event-attachment";
import { MemberFactory } from "test/factory/make-member";

describe("Edit Event (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let eventFactory: EventFactory;
  let jwt: JwtService;
  let attachmentFactory: AttachmentFactory;
  let eventAttachmentFactory: EventAttachmentFactory;
  let prisma: PrismaService;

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
    memberFactory = moduleRef.get(MemberFactory);
    eventFactory = moduleRef.get(EventFactory);
    jwt = moduleRef.get(JwtService);
    prisma = moduleRef.get(PrismaService);
    attachmentFactory = moduleRef.get(AttachmentFactory);
    eventAttachmentFactory = moduleRef.get(EventAttachmentFactory);

    await app.init();
  });

  test("[PUT] /events/:id", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
      title: "Some title",
    });

    const attachment1 = await attachmentFactory.makePrismaAttachment({});
    const attachment2 = await attachmentFactory.makePrismaAttachment({});

    await eventAttachmentFactory.makePrismaEventAttachment({
      attachmentId: attachment1.id,
      eventId: event.id,
      isMain: false,
    });

    await eventAttachmentFactory.makePrismaEventAttachment({
      attachmentId: attachment2.id,
      eventId: event.id,
      isMain: false,
    });

    const attachment3 = await attachmentFactory.makePrismaAttachment({});

    const response = await request(app.getHttpServer())
      .put(`/events/${event.id.toString()}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Event title",
        description: "Event description",
        category: "Event category",
        startAt: new Date(),
        authorId: user.id,
        attachments: [attachment1.id.toString(), attachment3.id.toString()],
      });

    expect(response.status).toBe(204);

    const eventOnDatabase = await prisma.event.findFirst({
      where: {
        title: "Event title",
        description: "Event description",
        slug: "event-title",
      },
    });

    expect(eventOnDatabase).toBeTruthy();

    const attachmentOnDatabase = await prisma.attachment.findMany({
      where: {
        eventId: eventOnDatabase?.id,
      },
    });

    expect(attachmentOnDatabase).toHaveLength(2);
    expect(attachmentOnDatabase).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: attachment1.id.toString(),
        }),
        expect.objectContaining({
          id: attachment3.id.toString(),
        }),
      ]),
    );
  });
});
