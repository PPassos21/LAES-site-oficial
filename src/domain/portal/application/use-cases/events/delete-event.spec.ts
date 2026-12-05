import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { beforeEach, describe, expect, it } from "vitest";
import { DeleteEventUseCase } from "./delete-event";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { makeEvent } from "test/factory/make-event";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";

let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: DeleteEventUseCase;

describe("Delete Event", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new DeleteEventUseCase(inMemoryEventsRepository);
  });

  it("should be able to delete a event", async () => {
    const newEvent = makeEvent({}, new UniqueEntityID("12345"));

    await inMemoryEventsRepository.create(newEvent);

    const result = await sut.execute({
      eventId: newEvent.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryEventsRepository.items[0]).toBeUndefined();
  });
});
