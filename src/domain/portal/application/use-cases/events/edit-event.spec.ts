import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { beforeEach, describe, expect, it } from "vitest";
import { makeEvent } from "test/factory/make-event";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { makeEventAttachment } from "test/factory/make-event-attachment";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { EditEventUseCase } from "./edit-event";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: EditEventUseCase;

describe("Edit Event", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new EditEventUseCase(
      inMemoryEventsRepository,
      inMemoryEventAttachmentsRepository,
    );
  });

  it("should be able to edit a event", async () => {
    const newEvent = makeEvent({}, new UniqueEntityID("12345"));

    await inMemoryEventsRepository.create(newEvent);

    await inMemoryEventAttachmentsRepository.items.push(
      makeEventAttachment(
        {
          attachmentId: new UniqueEntityID("1"),
          eventId: newEvent.id,
        },
        new UniqueEntityID("UniqueEntityID-1"),
      ),
    );

    const result = await sut.execute({
      eventId: newEvent.id.toString(),
      title: "edit title",
      description: "edit description",
      category: "edit category",
      location: "edit location",
      startAt: "2025-04-20T08:30:01",
      speakerName: "edit speaker",
      attachmentsIds: ["1", "3"],
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryEventsRepository.items[0].title).toBe("edit title");
    expect(inMemoryEventsRepository.items[0].description).toBe(
      "edit description",
    );

    expect(
      inMemoryEventsRepository.items[0].attachments.currentItems,
    ).toHaveLength(2);

    expect(inMemoryEventsRepository.items[0].attachments.currentItems).toEqual([
      expect.objectContaining({ attachmentId: new UniqueEntityID("1") }),
      expect.objectContaining({ attachmentId: new UniqueEntityID("3") }),
    ]);
  });
});
