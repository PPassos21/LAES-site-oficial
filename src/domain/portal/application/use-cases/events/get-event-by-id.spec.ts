import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { makeEvent } from "test/factory/make-event";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { makeAttachment } from "test/factory/make-attachment";
import { makeEventAttachment } from "test/factory/make-event-attachment";
import { GetEventByIdUseCase } from "./get-event-by-id";



let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let inMemoryEventsRepository: InMemoryEventsRepository;
let sut: GetEventByIdUseCase;



describe("Get event by id", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository = new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new GetEventByIdUseCase(inMemoryEventsRepository);
  });

  it("should be able to get an event by id with its attachments", async () => {
    const event = makeEvent({ title: "Workshop de Clean Arch" });
    await inMemoryEventsRepository.create(event);

    const attachment1 = makeAttachment({ title: "Capa" });
    const attachment2 = makeAttachment({ title: "Slides" });
    inMemoryAttachmentsRepository.items.push(attachment1, attachment2);

    inMemoryEventAttachmentsRepository.items.push(
      makeEventAttachment({
        eventId: event.id,
        attachmentId: attachment1.id,
        isMain: true,
      }),
      makeEventAttachment({
        eventId: event.id,
        attachmentId: attachment2.id,
        isMain: false,
      }),
    );

    const response = await sut.execute({
      eventId: event.id.toString(),
    });

    expect(response.isRight()).toBeTruthy();
    
    if (response.isRight()) {
      expect(response.value.event.title).toEqual("Workshop de Clean Arch");
      expect(response.value.event.attachments).toHaveLength(2);
      
      expect(response.value.event.attachments).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: attachment1.id,
            title: "Capa",
            isMain: true,
          }),
          expect.objectContaining({
            id: attachment2.id,
            title: "Slides",
            isMain: false,
          }),
        ])
      );
    }
  });

  it("should not be able to get an event with a wrong id", async () => {
    const response = await sut.execute({
      eventId: "non-existing-id",
    });

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });
});