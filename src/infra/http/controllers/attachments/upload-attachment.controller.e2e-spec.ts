import { AppModule } from "@infra/app.module";
import { INestApplication } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { DatabaseModule } from "@infra/database/database.module";
import { MemberFactory } from "test/factory/make-member";

describe("Upload Attachment (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = moduleRef.get(MemberFactory);
    jwt = moduleRef.get(JwtService);

    await app.init();
  });

  test("[POST] /attachments", async () => {
    const member = await memberFactory.makePrismaMember();

    const accessToken = jwt.sign({ sub: member.id.toString() });

    const response = await request(app.getHttpServer())
      .post("/attachments")
      .set("Authorization", `Bearer ${accessToken}`)
      .attach("file", "./test/e2e/sample-upload.jpg");

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      attachmentId: expect.any(String),
    });
  });
});
