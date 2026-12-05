import { EventsRepository } from "@domain/portal/application/repositories/events-repository";
import { AppModule } from "@infra/app.module";
import { CacheRepository } from "@infra/cache/cache-repository";
import { CacheModule } from "@infra/cache/cache.module";
import { DatabaseModule } from "@infra/database/database.module";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { EventFactory } from "test/factory/make-event";
import { MemberFactory } from "test/factory/make-member";

describe("Prisma Events Repository (E2E)", () => {
  let app: INestApplication;
  let memberFactory: MemberFactory;
  let eventFactory: EventFactory;
  let cacheRepository: CacheRepository;
  let eventsRepository: EventsRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule, CacheModule],
      providers: [MemberFactory, EventFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    memberFactory = moduleRef.get(MemberFactory);
    eventFactory = moduleRef.get(EventFactory);
    cacheRepository = moduleRef.get(CacheRepository);
    eventsRepository = moduleRef.get(EventsRepository);

    await app.init();
  });


  it("Should cache events with anexos", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const slug = event.slug.value;

    const eventDetails = await eventsRepository.findBySlugWithAnexos(slug);

    const cached = await cacheRepository.get(`event:${slug}:anexos`);

    if (!cached) {
      throw new Error();
    }

    console.log("cached 1" + cached);

    expect(JSON.parse(cached)).toEqual(
      expect.objectContaining({
        id: eventDetails?.eventId.toString(),
      }),
    );
  });

  it("Should return cached event with anexos on subsequent calls", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const slug = event.slug.value;

    let cached = await cacheRepository.get(`event:${slug}:anexos`);

    expect(cached).toBeNull();

    await eventsRepository.findBySlugWithAnexos(slug);

    cached = await cacheRepository.get(`event:${slug}:anexos`);

    expect(cached).not.toBeNull();

    if (!cached) {
      throw new Error();
    }

    console.log("cached 2" + cached);

    const eventDetails = await eventsRepository.findBySlugWithAnexos(slug);

    expect(JSON.parse(cached)).toEqual(
      expect.objectContaining({
        id: eventDetails?.eventId.toString(),
      }),
    );
  });

  it("Should reset events with anexos cache when saving the event", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const slug = event.slug.value;

    await cacheRepository.set(
      `event:${slug}:anexos`,
      JSON.stringify({ empty: true }),
    );

    await eventsRepository.save(event);

    const cached = await cacheRepository.get(`event:${slug}:anexos`);

    expect(cached).toBeNull();
  });

  it("Should cache recent events on findManyRecentWithAnexo", async () => {
    const user = await memberFactory.makePrismaMember();

    await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    const page = 1;

    const eventsDetails = await eventsRepository.findManyRecentWithAnexo(page);

    const cached = await cacheRepository.get(`events:recent:page:${page}`);

    expect(cached).not.toBeNull();

    if (!cached) {
      throw new Error();
    }

    expect(JSON.parse(cached)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: eventsDetails[0].eventId.toString(),
        }),
      ]),
    );
  });

  it("Should return cached recent events on subsequent calls", async () => {
    const page = 1;

    // Mockamos um dado falso direto no cache para provar que a função não vai no Prisma
    const fakeCachedData = [
      {
        id: "fake-event-id",
        title: "Evento Falso do Cache",
        attachments: [],
      },
    ];

    await cacheRepository.set(
      `events:recent:page:${page}`,
      JSON.stringify(fakeCachedData),
    );

    const eventsDetails = await eventsRepository.findManyRecentWithAnexo(page);

    expect(eventsDetails[0].eventId.toString()).toBe("fake-event-id");
    expect(eventsDetails[0].title).toBe("Evento Falso do Cache");
  });

  it("Should clear recent events cache patterns when saving the event", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    await cacheRepository.set(
      `events:recent:page:1`,
      JSON.stringify({ empty: true }),
    );
    await cacheRepository.set(
      `events:recent:page:2`,
      JSON.stringify({ empty: true }),
    );
    await cacheRepository.set(
      `events:recent:page:3`,
      JSON.stringify({ empty: true }),
    );

    event.title = "Título Atualizado";
    await eventsRepository.save(event);

    const cachedPage1 = await cacheRepository.get(`events:recent:page:1`);
    const cachedPage2 = await cacheRepository.get(`events:recent:page:2`);
    const cachedPage3 = await cacheRepository.get(`events:recent:page:3`);

    expect(cachedPage1).toBeNull();
    expect(cachedPage2).toBeNull();
    expect(cachedPage3).toBeNull();
  });

  it("Should cache upcoming events on findUpComingWithAnexo", async () => {
    const user = await memberFactory.makePrismaMember();

    // Cria um evento com data no futuro
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      startAt: futureDate,
    });

    const page = 1;

    const eventsDetails = await eventsRepository.findUpComingWithAnexo(page);
    const cached = await cacheRepository.get(`events:upcoming:page:${page}`);

    expect(cached).not.toBeNull();
    if (!cached) throw new Error();

    expect(JSON.parse(cached)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: eventsDetails[0].eventId.toString(),
        }),
      ]),
    );
  });

  it("Should return cached upcoming events on subsequent calls", async () => {
    const page = 1;

    const fakeCachedData = [
      {
        id: "fake-upcoming-id",
        title: "Evento Futuro Falso",
        attachments: [],
      },
    ];

    await cacheRepository.set(
      `events:upcoming:page:${page}`,
      JSON.stringify(fakeCachedData),
    );

    const eventsDetails = await eventsRepository.findUpComingWithAnexo(page);

    expect(eventsDetails[0].eventId.toString()).toBe("fake-upcoming-id");
    expect(eventsDetails[0].title).toBe("Evento Futuro Falso");
  });

  it("Should cache past events on findPastWithAnexo", async () => {
    const user = await memberFactory.makePrismaMember();

    // Cria um evento com data no passado
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 10);

    await eventFactory.makePrismaEvent({
      authorId: user.id,
      startAt: pastDate,
    });

    const page = 1;

    const eventsDetails = await eventsRepository.findPastWithAnexo(page);
    const cached = await cacheRepository.get(`events:past:page:${page}`);

    expect(cached).not.toBeNull();
    if (!cached) throw new Error();

    expect(JSON.parse(cached)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: eventsDetails[0].eventId.toString(),
        }),
      ]),
    );
  });

  it("Should return cached past events on subsequent calls", async () => {
    const page = 1;

    const fakeCachedData = [
      {
        id: "fake-past-id",
        title: "Evento Passado Falso",
        attachments: [],
      },
    ];

    await cacheRepository.set(
      `events:past:page:${page}`,
      JSON.stringify(fakeCachedData),
    );

    const eventsDetails = await eventsRepository.findPastWithAnexo(page);

    expect(eventsDetails[0].eventId.toString()).toBe("fake-past-id");
    expect(eventsDetails[0].title).toBe("Evento Passado Falso");
  });

  it("Should clear upcoming events cache patterns when saving the event", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    // Simulamos que temos múltiplas páginas de eventos futuros em cache
    await cacheRepository.set(`events:upcoming:page:1`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`events:upcoming:page:2`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`events:upcoming:page:3`, JSON.stringify({ empty: true }));

    // Atualizamos o evento (o save deve disparar o deleteByPattern do upcoming)
    event.title = "Título Atualizado - Futuro";
    await eventsRepository.save(event);

    // Buscamos as chaves para verificar se o SCAN varreu e apagou todas
    const cachedPage1 = await cacheRepository.get(`events:upcoming:page:1`);
    const cachedPage2 = await cacheRepository.get(`events:upcoming:page:2`);
    const cachedPage3 = await cacheRepository.get(`events:upcoming:page:3`);

    expect(cachedPage1).toBeNull();
    expect(cachedPage2).toBeNull();
    expect(cachedPage3).toBeNull();
  });

  it("Should clear past events cache patterns when saving the event", async () => {
    const user = await memberFactory.makePrismaMember();

    const event = await eventFactory.makePrismaEvent({
      authorId: user.id,
    });

    // Simulamos que temos múltiplas páginas de eventos passados em cache
    await cacheRepository.set(`events:past:page:1`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`events:past:page:2`, JSON.stringify({ empty: true }));
    await cacheRepository.set(`events:past:page:3`, JSON.stringify({ empty: true }));

    // Atualizamos o evento (o save deve disparar o deleteByPattern do past)
    event.title = "Título Atualizado - Passado";
    await eventsRepository.save(event);

    // Buscamos as chaves para verificar se o SCAN varreu e apagou todas
    const cachedPage1 = await cacheRepository.get(`events:past:page:1`);
    const cachedPage2 = await cacheRepository.get(`events:past:page:2`);
    const cachedPage3 = await cacheRepository.get(`events:past:page:3`);

    expect(cachedPage1).toBeNull();
    expect(cachedPage2).toBeNull();
    expect(cachedPage3).toBeNull();
  });
});
