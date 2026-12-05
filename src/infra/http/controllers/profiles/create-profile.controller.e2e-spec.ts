import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { JwtService } from '@nestjs/jwt'
import { DatabaseModule } from '@/infra/database/database.module'
import { MemberFactory } from 'test/factory/make-member'
import { AttachmentFactory } from 'test/factory/make-attachment'

describe('Create Profile (E2E)', () => {
  let app: INestApplication
  let prisma: PrismaService
  let memberFactory: MemberFactory
  let attachmentFactory: AttachmentFactory
  let jwt: JwtService

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, AttachmentFactory],
    }).compile()

    app = moduleRef.createNestApplication()
    prisma = moduleRef.get(PrismaService)
    memberFactory = moduleRef.get(MemberFactory)
    attachmentFactory = moduleRef.get(AttachmentFactory)
    jwt = moduleRef.get(JwtService)

    await app.init()
  })

  test('[POST] /profiles', async () => {
    const user = await memberFactory.makePrismaMember()
    const accessToken = jwt.sign({ sub: user.id.toString() })

    const attachment = await attachmentFactory.makePrismaAttachment()

    const response = await request(app.getHttpServer())
      .post('/profiles')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Vinícius Gomes',
        position: 'Vice-Presidente',
        attachmentId: attachment.id.toString(),
      })

    expect(response.statusCode).toBe(201)

    const profileOnDatabase = await prisma.profile.findFirst({
      where: {
        name: 'Vinícius Gomes',
      },
    })

    expect(profileOnDatabase).toBeTruthy()
    expect(profileOnDatabase?.attachmentId).toBe(attachment.id.toString())
  })
})