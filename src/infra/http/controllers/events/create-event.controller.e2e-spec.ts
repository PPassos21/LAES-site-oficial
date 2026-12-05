import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AttachmentFactory } from "test/factory/make-attachment";
import { MemberFactory } from "test/factory/make-member";

describe("Create event (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let jwt: JwtService;
  let prisma: PrismaService;
  let attachmentFactory: AttachmentFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, AttachmentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = moduleRef.get(MemberFactory);
    jwt = moduleRef.get(JwtService);
    prisma = moduleRef.get(PrismaService);
    attachmentFactory = moduleRef.get(AttachmentFactory);

    await app.init();
  });

  test("[POST] /events", async () => {
    const user = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({
      sub: user.id.toString(),
    });

    const attachment1 = await attachmentFactory.makePrismaAttachment();
    const attachment2 = await attachmentFactory.makePrismaAttachment();

    const response = await request(app.getHttpServer())
      .post("/events")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Event title",
        description: "Event description",
        category: "Event category",
        location: "Event location",
        startAt: new Date().toISOString(),
        attachments: [attachment1.id.toString(), attachment2.id.toString()],
        mainAttachmentId: attachment2.id.toString(),
      });

    expect(response.status).toBe(201);

    const eventOnDatabase = await prisma.event.findFirst({
      where: { slug: "event-title" },
    });

    expect(eventOnDatabase).toBeTruthy();

    const attachmentsOnDatabase = await prisma.attachment.findMany({
      where: {
        eventId: eventOnDatabase?.id,
      },
    });

    // Valida se salvou os 2 anexos e se a flag isMain está correta
    expect(attachmentsOnDatabase).toHaveLength(2);
    expect(attachmentsOnDatabase).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: attachment1.id.toString(),
          isMain: false,
        }),
        expect.objectContaining({
          id: attachment2.id.toString(),
          isMain: true, // Garante que o attachment2 virou a capa
        }),
      ]),
    );
  });
});
