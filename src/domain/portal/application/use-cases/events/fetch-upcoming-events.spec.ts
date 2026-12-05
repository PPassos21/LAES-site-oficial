import { describe, it, beforeEach, expect } from "vitest";
import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { makeEvent } from "test/factory/make-event";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { makeAttachment } from "test/factory/make-attachment";
import { makeEventAttachment } from "test/factory/make-event-attachment";
import { FetchUpcomingEventsUseCase } from "./fetch-upcoming-events";

let inMemoryAttachmentRepository: InMemoryAttachmentsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: FetchUpcomingEventsUseCase;

describe("Find Upcoming Events", () => {
  beforeEach(() => {
    inMemoryAttachmentRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentRepository,
    );
    sut = new FetchUpcomingEventsUseCase(inMemoryEventsRepository);
  });

  it("should be able to fetch upcoming events", async () => {
    await inMemoryEventsRepository.create(
      makeEvent({
        startAt: new Date("2030-01-01"),
      }),
    );

    await inMemoryEventsRepository.create(
      makeEvent({
        startAt: new Date("2020-01-01"),
      }),
    );

    const result = await sut.execute({
      page: 1,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.events).toHaveLength(1);
    expect(result.value?.events[0].startAt).toEqual(new Date("2030-01-01"));
  });

  it("should be able to fetch upcoming events with anexos", async () => {
    const upcomingEvent = makeEvent({
      title: "Future Event",
      startAt: new Date("2030-01-01"),
    });
    await inMemoryEventsRepository.create(upcomingEvent);

    const pastEvent = makeEvent({
      title: "Past Event",
      startAt: new Date("2020-01-01"),
    });
    await inMemoryEventsRepository.create(pastEvent);

    const attachment = makeAttachment({
      title: "Event Banner",
    });
    await inMemoryAttachmentRepository.create(attachment);

    await inMemoryEventAttachmentsRepository.createMany([
      makeEventAttachment({
        eventId: upcomingEvent.id,
        attachmentId: attachment.id,
      }),
    ]);

    const result = await sut.execute({
      page: 1,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.events).toHaveLength(1);

    expect(result.value?.events).toEqual([
      expect.objectContaining({
        title: "Future Event",
        startAt: new Date("2030-01-01"),
        attachments: [
          expect.objectContaining({
            title: "Event Banner",
          }),
        ],
      }),
    ]);
  });
});
