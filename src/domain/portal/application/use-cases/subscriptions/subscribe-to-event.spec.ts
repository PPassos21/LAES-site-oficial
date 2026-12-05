import { describe, it, beforeEach, expect } from "vitest";
import { InMemoryEventSubscriptionsRepository } from "test/repositories/in-memory-event-subscriptions-repository";
import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { SubscribeToEventUseCase } from "./subscribe-to-event";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { makeEvent } from "test/factory/make-event";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";

let inMemoryAttachmentRepository: InMemoryAttachmentsRepository
let inMemoryEventSubscriptionsRepository: InMemoryEventSubscriptionsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: SubscribeToEventUseCase;

describe("Subscribe to Event", () => {
  beforeEach(() => {
    inMemoryAttachmentRepository= new InMemoryAttachmentsRepository()
    inMemoryEventSubscriptionsRepository = new InMemoryEventSubscriptionsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentRepository
    );
    sut = new SubscribeToEventUseCase(
      inMemoryEventSubscriptionsRepository,
      inMemoryEventsRepository,
    );
  });

  it("should be able to create a registration", async () => {
    const event = makeEvent({ vacancies: 10 });

    await inMemoryEventsRepository.create(event);

    const result = await sut.execute({
      eventId: event.id.toString(),
      name: "John doe",
      email: "johndoe@email.com",
      phone: "63999999999",
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryEventSubscriptionsRepository.items).toHaveLength(1);
  });

  it("should not allow duplicate email for same event", async () => {
    const event = makeEvent({ vacancies: 10 });

    await inMemoryEventsRepository.create(event);

    await sut.execute({
      eventId: event.id.toString(),
      name: "Vinicius",
      email: "vinicius@email.com",
      phone: "63999999999",
    });

    const result = await sut.execute({
      eventId: event.id.toString(),
      name: "Outro",
      email: "vinicius@email.com",
      phone: "63999999999",
    });

    expect(result.isLeft()).toBe(true);
  });

  it("should not allow subscribe when event is full", async () => {
    const event = makeEvent({ vacancies: 1 });

    await inMemoryEventsRepository.create(event);

    await sut.execute({
      eventId: event.id.toString(),
      name: "User 1",
      email: "user1@email.com",
      phone: "63999999999",
    });

    const result = await sut.execute({
      eventId: event.id.toString(),
      name: "User 2",
      email: "user2@email.com",
      phone: "63999999999",
    });

    expect(result.isLeft()).toBe(true);
  });

  it("should not allow subscribe if event does not exist", async () => {
    const result = await sut.execute({
      eventId: "invalid-id",
      name: "Vinicius",
      email: "vinicius@email.com",
      phone: "63999999999",
    });

    expect(result.isLeft()).toBe(true);
  });
});
