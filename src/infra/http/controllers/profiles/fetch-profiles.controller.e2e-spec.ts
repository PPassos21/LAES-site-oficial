import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '@/infra/app.module'
import { DatabaseModule } from '@/infra/database/database.module'
import { MemberFactory } from 'test/factory/make-member'
import { AttachmentFactory } from 'test/factory/make-attachment'
import { ProfileFactory } from 'test/factory/make-profile'

describe('Fetch Profiles (E2E)', () => {
  let app: INestApplication
  let memberFactory: MemberFactory
  let attachmentFactory: AttachmentFactory
  let profileFactory: ProfileFactory

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [MemberFactory, AttachmentFactory, ProfileFactory],
    }).compile()

    app = moduleRef.createNestApplication()
    memberFactory = moduleRef.get(MemberFactory)
    attachmentFactory = moduleRef.get(AttachmentFactory)
    profileFactory = moduleRef.get(ProfileFactory)

    await app.init()
  })

  test('[GET] /profiles', async () => {
    const user = await memberFactory.makePrismaMember()
    
    const attachment = await attachmentFactory.makePrismaAttachment({
      title: 'Foto de Perfil',
      url: 'https://github.com/vinicius.png',
    })

    await profileFactory.makePrismaProfile({
      authorId: user.id,
      attachmentId: attachment.id,
      name: 'Vinícius Gomes',
      position: 'Vice-Presidente',
    })

    const response = await request(app.getHttpServer()).get('/profiles').send()

    expect(response.statusCode).toBe(200)
    expect(response.body.profiles).toHaveLength(1)
    
    expect(response.body.profiles[0]).toMatchObject({
      name: 'Vinícius Gomes',
      position: 'Vice-Presidente',
      attachment: {
        title: 'Foto de Perfil',
        url: 'https://github.com/vinicius.png',
      },
    })
    
    expect(typeof response.body.profiles[0].attachment.id).toBe('string')
  })

  test('[GET] /profiles (Pagination)', async () => {
    const user = await memberFactory.makePrismaMember()


    const attachment1 = await attachmentFactory.makePrismaAttachment()
    await profileFactory.makePrismaProfile({ authorId: user.id, attachmentId: attachment1.id })
    
    const attachment2 = await attachmentFactory.makePrismaAttachment()
    await profileFactory.makePrismaProfile({ authorId: user.id, attachmentId: attachment2.id })

    const response = await request(app.getHttpServer())
      .get('/profiles')
      .query({ page: 1 })
      .send()

    expect(response.statusCode).toBe(200)
    expect(response.body.profiles.length).toBeGreaterThanOrEqual(2)
  })
})