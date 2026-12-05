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

describe("Delete Event (E2E)", () => {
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

  test("[DELETE] /events/:id", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const event = await eventFactory.makePrismaEvent({
      title: "Event title",
      description: "Event description",
      category: "Event category",
      location: "Event location",
      startAt: new Date(),
      authorId: user.id,
    });

    const attachment1 = await attachmentFactory.makePrismaAttachment({
      title: "Some title",
    });

    await eventAttachmentFactory.makePrismaEventAttachment({
      attachmentId: attachment1.id,
      eventId: event.id,
      isMain: false,
    });

    const response = await request(app.getHttpServer())
      .delete(`/events/${event.id.toString()}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send();

    expect(response.status).toBe(204);

    const eventOnDatabase = await prisma.event.findUnique({
      where: {
        id: event.id.toString(),
      },
    });

    expect(eventOnDatabase).toBeNull();

    const attachmentOnDatabase = await prisma.attachment.findMany({
      where: {
        id: attachment1.id.toString(),
      },
    });

    expect(attachmentOnDatabase).toHaveLength(0);
  });
});
