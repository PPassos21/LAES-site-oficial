import { describe, it, beforeEach, expect } from "vitest";
import { InMemoryEventSubscriptionsRepository } from "test/repositories/in-memory-event-subscriptions-repository";
import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { makeEvent } from "test/factory/make-event";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { makeSubscription } from "test/factory/make-event-subscription";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { FetchEventSubscriptionsUseCase } from "./fetch-event-subscriptions";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventSubscriptionsRepository: InMemoryEventSubscriptionsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: FetchEventSubscriptionsUseCase;

describe("List Registrations By Event", () => {
  beforeEach(() => {
    inMemoryEventSubscriptionsRepository =
      new InMemoryEventSubscriptionsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();

    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );

    sut = new FetchEventSubscriptionsUseCase(
      inMemoryEventSubscriptionsRepository,
      inMemoryEventsRepository,
    );
  });

  it("should be able to list subscriptions of an event", async () => {
    const event = makeEvent();

    await inMemoryEventsRepository.create(event);

    await inMemoryEventSubscriptionsRepository.create(
      makeSubscription({ eventId: event.id }),
    );

    await inMemoryEventSubscriptionsRepository.create(
      makeSubscription({ eventId: event.id }),
    );

    const result = await sut.execute({
      eventId: event.id.toString(),
      page: 1,
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.subscriptions).toHaveLength(2);
    }
  });

  it("should not list subscriptions if event does not exist", async () => {
    const result = await sut.execute({
      eventId: "invalid-id",
      page: 1,
    });

    expect(result.isLeft()).toBe(true);
  });
});
