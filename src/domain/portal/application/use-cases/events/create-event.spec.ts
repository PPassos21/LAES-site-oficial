import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { CreateEventUseCase } from "./create-event";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: CreateEventUseCase;

describe("Create Event", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository =
      new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new CreateEventUseCase(inMemoryEventsRepository);
  });

  it("should be able to create a new event without attachments", async () => {
    const result = await sut.execute({
      authorId: "123456",
      title: "title-example",
      description: "description-example",
      category: "category-example",
      location: "location-example",
      startAt: "2025-04-20T08:30:00",
      attachmentsIds: [],
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.event.title).toEqual("title-example");
    expect(inMemoryEventsRepository.items[0]).toEqual(result.value?.event);
  });

  it("should be able to create an event with attachments and set the main image", async () => {
    const result = await sut.execute({
      authorId: "123456",
      title: "title-example",
      description: "description-example",
      category: "category-example",
      location: "location-example",
      startAt: "2025-04-20T08:30:00",
      attachmentsIds: ["attachment-1", "attachment-2"],
      mainAttachmentId: "attachment-2",
    });

    expect(result.isRight()).toBe(true);
    expect(
      inMemoryEventsRepository.items[0].attachments.currentItems,
    ).toHaveLength(2);

    // Valida se a propriedade isMain foi atribuída corretamente aos attachments
    expect(inMemoryEventsRepository.items[0].attachments.currentItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          attachmentId: new UniqueEntityID("attachment-1"),
          isMain: false,
        }),
        expect.objectContaining({
          attachmentId: new UniqueEntityID("attachment-2"),
          isMain: true,
        }),
      ]),
    );
  });
});
