import { ProfilesRepository } from "@domain/portal/application/repositories/profiles-repository";
import { AppModule } from "@infra/app.module";
import { CacheRepository } from "@infra/cache/cache-repository";
import { CacheModule } from "@infra/cache/cache.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { MemberFactory } from "test/factory/make-member";
import { ProfileFactory } from "test/factory/make-profile";
import { AttachmentFactory } from "test/factory/make-attachment";

describe("Prisma Profiles Repository (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let attachmentFactory: AttachmentFactory;
  let profileFactory: ProfileFactory;
  let cacheRepository: CacheRepository;
  let profilesRepository: ProfilesRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule, CacheModule],
      providers: [MemberFactory, AttachmentFactory, ProfileFactory], // Injetando as 3 factories!
    }).compile();

    app = moduleRef.createNestApplication();

    // Resgatando as dependências
    memberFactory = moduleRef.get(MemberFactory);
    attachmentFactory = moduleRef.get(AttachmentFactory);
    profileFactory = moduleRef.get(ProfileFactory);
    cacheRepository = moduleRef.get(CacheRepository);
    profilesRepository = moduleRef.get(ProfilesRepository);

    await app.init();
  });

  it("Should cache profiles with anexo on findManyWithAnexo", async () => {
    // 1. Cria as chaves estrangeiras reais no banco
    const member = await memberFactory.makePrismaMember();
    const attachment = await attachmentFactory.makePrismaAttachment();

    // 2. Cria o perfil atrelado às chaves
    await profileFactory.makePrismaProfile({
      authorId: member.id,
      attachmentId: attachment.id,
    });

    const page = 1;

    // A primeira chamada deve ir no Prisma e salvar no Redis
    const profilesDetails = await profilesRepository.findManyWithAnexo(page);
    const cached = await cacheRepository.get(
      `profiles:with-anexo:page:${page}`,
    );

    // Validações
    expect(cached).not.toBeNull();
    if (!cached) throw new Error();

    expect(JSON.parse(cached)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: profilesDetails[0].profileId.toString(), // ✅ Chave 'id', pegando o valor de 'profileId'
        }),
      ]),
    );
  });


  it("Should return cached profiles with anexo on subsequent calls", async () => {
    const page = 1;

    // CORREÇÃO AQUI: O dado falso precisa imitar perfeitamente o
    // formato de retorno do Prisma, para que o Mapper não quebre.
    const fakeCachedData = [
      {
        id: "fake-profile-id", // O Mapper vai ler isso aqui!
        authorId: "fake-author-id",
        name: "Membro Falso do Cache",
        position: "Diretor Falso",
        attachmentId: "fake-attachment-id",
        createdAt: new Date().toISOString(),
        updatedAt: null,
        attachment: {
          id: "fake-attachment-id",
          title: "Foto Falsa",
          url: "url-falsa",
          isMain: false,
        },
      },
    ];

    await cacheRepository.set(
      `profiles:with-anexo:page:${page}`,
      JSON.stringify(fakeCachedData),
    );

    const profilesDetails = await profilesRepository.findManyWithAnexo(page);

    // Como o Mapper funcionou perfeitamente agora, ele devolve o ID falso mapeado!
    expect(profilesDetails[0].profileId.toString()).toBe("fake-profile-id");
    expect(profilesDetails[0].name).toBe("Membro Falso do Cache");
  });

  it("Should clear profiles with anexo cache patterns when saving the profile", async () => {
    // 1. Cria as dependências obrigatórias no banco de dados (Chaves Estrangeiras)
    const member = await memberFactory.makePrismaMember();
    const attachment = await attachmentFactory.makePrismaAttachment();

    // 2. Cria o perfil atrelado ao membro e ao anexo
    const profile = await profileFactory.makePrismaProfile({
      authorId: member.id,
      attachmentId: attachment.id,
    });

    // 3. Simulamos a existência de múltiplas páginas em cache
    await cacheRepository.set(`profiles:with-anexo:page:1`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`profiles:with-anexo:page:2`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`profiles:with-anexo:page:3`, JSON.stringify({ empty: true }));

    // 4. Modifica um dado e aciona o método de salvamento (que deve disparar a limpeza do cache)
    profile.name = "Nome Editado na Gestão Atual";
    await profilesRepository.save(profile);

    // 5. Tenta buscar as chaves recém-apagadas no Redis
    const cachedPage1 = await cacheRepository.get(`profiles:with-anexo:page:1`);
    const cachedPage2 = await cacheRepository.get(`profiles:with-anexo:page:2`);
    const cachedPage3 = await cacheRepository.get(`profiles:with-anexo:page:3`);

    // 6. Garante que todas as chaves foram destruídas pelo comando SCAN
    expect(cachedPage1).toBeNull();
    expect(cachedPage2).toBeNull();
    expect(cachedPage3).toBeNull();
  });
});
