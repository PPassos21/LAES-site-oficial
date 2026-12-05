import { InMemoryProfilesRepository } from "test/repositories/in-memory-profiles-repository";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { CreateProfileUseCase } from "./create-profile";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryProfilesRepository: InMemoryProfilesRepository;
let sut: CreateProfileUseCase;

describe("Create Profile Use Case", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryProfilesRepository = new InMemoryProfilesRepository(
      inMemoryAttachmentsRepository,
    );
    sut = new CreateProfileUseCase(inMemoryProfilesRepository);
  });

  it("should be able to create a profile", async () => {
    const result = await sut.execute({
      authorId: "author-1",
      name: "Vinícius Gomes",
      position: "Vice-Presidente da LAES",
      attachmentId: "attachment-1",
    });

    expect(result.isRight()).toBe(true);

    expect(inMemoryProfilesRepository.items).toHaveLength(1);

    expect(inMemoryProfilesRepository.items[0]).toEqual(
      expect.objectContaining({
        name: "Vinícius Gomes",
        position: "Vice-Presidente da LAES",
      }),
    );
    expect(inMemoryProfilesRepository.items[0].attachmentId.toString()).toBe(
      "attachment-1",
    );
    expect(inMemoryProfilesRepository.items[0].authorId.toString()).toBe(
      "author-1",
    );
  });
});
