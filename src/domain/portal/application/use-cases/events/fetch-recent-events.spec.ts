import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { FetchRecentEventsUseCase } from "./fetch-recent-events";
import { beforeEach, describe, expect, it } from "vitest";
import { makeEvent } from "test/factory/make-event";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { makeEventAttachment } from "test/factory/make-event-attachment";
import { makeAttachment } from "test/factory/make-attachment";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let sut: FetchRecentEventsUseCase;

describe("Fetch recent events", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new FetchRecentEventsUseCase(inMemoryEventsRepository);
  });

  it("should be able to fetch recent events", async () => {
    await inMemoryEventsRepository.create(
      makeEvent({ createdAt: new Date("2025-0-10") }),
    );
    await inMemoryEventsRepository.create(
      makeEvent({ createdAt: new Date("2025-0-11") }),
    );
    await inMemoryEventsRepository.create(
      makeEvent({ createdAt: new Date("2025-0-12") }),
    );

    const result = await sut.execute({
      page: 1,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.events).toEqual([
      expect.objectContaining({ createdAt: new Date("2025-0-12") }),
      expect.objectContaining({ createdAt: new Date("2025-0-11") }),
      expect.objectContaining({ createdAt: new Date("2025-0-10") }),
    ]);
  });

  it("should be able to fetch recent events with anexos", async () => {
    const event1 = makeEvent({ createdAt: new Date("2025-01-10") });
    const event2 = makeEvent({ createdAt: new Date("2025-01-11") });
    const event3 = makeEvent({ createdAt: new Date("2025-01-12") });

    await inMemoryEventsRepository.create(event1);
    await inMemoryEventsRepository.create(event2);
    await inMemoryEventsRepository.create(event3);

    const attachment = makeAttachment({ title: "Banner do Evento" });
    await inMemoryAttachmentsRepository.create(attachment);

    await inMemoryEventAttachmentsRepository.createMany([
      makeEventAttachment({
        eventId: event3.id,
        attachmentId: attachment.id,
      }),
    ]);

    const result = await sut.execute({
      page: 1,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.events).toHaveLength(3);
    expect(result.value?.events).toEqual([
      expect.objectContaining({
        createdAt: new Date("2025-01-12"),
        attachments: [expect.objectContaining({ title: "Banner do Evento" })],
      }),
      expect.objectContaining({
        createdAt: new Date("2025-01-11"),
        attachments: [],
      }),
      expect.objectContaining({
        createdAt: new Date("2025-01-10"),
        attachments: [],
      }),
    ]);
  });

  it("should be able to fetch paginated recent events", async () => {
    for (let i = 1; i <= 22; i++) {
      await inMemoryEventsRepository.create(makeEvent());
    }

    const result = await sut.execute({
      page: 2,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.events).toHaveLength(2);
  });
});
