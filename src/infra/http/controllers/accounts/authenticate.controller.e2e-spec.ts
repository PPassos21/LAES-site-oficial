import { AppModule } from "@infra/app.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { hash } from "bcryptjs";
import request from "supertest";
import { MemberFactory } from "test/factory/make-member";

describe("Authenticate (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = app.get(MemberFactory);

    await app.init();
  });

  test("[POST] /sessions", async () => {
    await memberFactory.makePrismaMember({
      email: "johndoe@gmail.com",
      password: await hash("123456", 8),
    });

    const response = await request(app.getHttpServer()).post("/sessions").send({
      email: "johndoe@gmail.com",
      password: "123456",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      access_token: expect.any(String),
    });
  });
});
