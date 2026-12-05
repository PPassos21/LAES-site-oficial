import { InMemoryEventsRepository } from "test/repositories/in-memory-events-repository";
import { makeEvent } from "test/factory/make-event";
import { makeAttachment } from "test/factory/make-attachment";
import { makeEventAttachment } from "test/factory/make-event-attachment";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { InMemoryEventAttachmentsRepository } from "test/repositories/in-memory-event-attachments.repository";
import { GetEventBySlugUseCase } from "./get-event-by-slug";

let inMemoryEventsRepository: InMemoryEventsRepository;
let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository;
let sut: GetEventBySlugUseCase; // System Under Test

describe("Get event by slug", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryEventAttachmentsRepository = new InMemoryEventAttachmentsRepository();
    inMemoryEventsRepository = new InMemoryEventsRepository(
      inMemoryEventAttachmentsRepository,
      inMemoryAttachmentsRepository,
    );
    sut = new GetEventBySlugUseCase(inMemoryEventsRepository);
  });

  it("should be able to get an event by slug with its attachments", async () => {
    const event = makeEvent({
      title: "Meu Evento Teste",
    });
    await inMemoryEventsRepository.create(event);

    const attachment1 = makeAttachment({ title: "Capa" });
    const attachment2 = makeAttachment({ title: "Fotos" });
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
      slug: event.slug.value, 
    });

    expect(response.isRight()).toBeTruthy();

    if (response.isRight()) {
      expect(response.value.event.title).toEqual("Meu Evento Teste");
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
            title: "Fotos",
            isMain: false,
          }),
        ])
      );
    }
  });

  it("should not be able to get an event with a wrong slug", async () => {
    const response = await sut.execute({
      slug: "um-slug-que-nao-existe",
    });

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });
});