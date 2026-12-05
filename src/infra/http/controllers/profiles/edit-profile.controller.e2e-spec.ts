import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "@/infra/app.module";
import { PrismaService } from "@/infra/database/prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { DatabaseModule } from "@/infra/database/database.module";
import { MemberFactory } from "test/factory/make-member";
import { AttachmentFactory } from "test/factory/make-attachment";
import { ProfileFactory } from "test/factory/make-profile";

describe("Edit Profile (E2E)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let memberFactory: MemberFactory;
  let attachmentFactory: AttachmentFactory;
  let profileFactory: ProfileFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, AttachmentFactory, ProfileFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
    memberFactory = moduleRef.get(MemberFactory);
    attachmentFactory = moduleRef.get(AttachmentFactory);
    profileFactory = moduleRef.get(ProfileFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test("[PUT] /profiles/:id", async () => {
    const user = await memberFactory.makePrismaMember();
    const accessToken = jwt.sign({ sub: user.id.toString() });

    const attachment = await attachmentFactory.makePrismaAttachment();
    const newAttachment = await attachmentFactory.makePrismaAttachment();

    const profile = await profileFactory.makePrismaProfile({
      authorId: user.id,
      attachmentId: attachment.id,
      name: "Nome Original",
      position: "Cargo Antigo",
    });

    const profileId = profile.id.toString();

    const response = await request(app.getHttpServer())
      .put(`/profiles/${profileId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Nome Atualizado",
        attachmentId: newAttachment.id.toString(),
      });

    expect(response.statusCode).toBe(204);

    const profileOnDatabase = await prisma.profile.findUnique({
      where: {
        id: profileId,
      },
    });

    expect(profileOnDatabase).toMatchObject({
      name: "Nome Atualizado",
      position: "Cargo Antigo",
      attachmentId: newAttachment.id.toString(),
    });
  });

});
