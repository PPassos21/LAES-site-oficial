import { InMemoryProfilesRepository } from "test/repositories/in-memory-profiles-repository";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { ResourceNotFoundError } from "../../errors/resource-not-found-error";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { EditProfileUseCase } from "./edit-profile";
import { makeProfile } from "test/factory/make-profile";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryProfilesRepository: InMemoryProfilesRepository;
let sut: EditProfileUseCase;

describe("Edit Profile Use Case", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryProfilesRepository = new InMemoryProfilesRepository(
      inMemoryAttachmentsRepository,
    );
    sut = new EditProfileUseCase(inMemoryProfilesRepository);
  });

  it("should be able to edit a profile completely", async () => {
    const newProfile = makeProfile(
      {
        authorId: new UniqueEntityID("author-1"),
        name: "Vinícius Gomes",
        position: "Membro",
        attachmentId: new UniqueEntityID("old-attachment"),
      },
      new UniqueEntityID("profile-1"),
    );

    await inMemoryProfilesRepository.create(newProfile);

    const result = await sut.execute({
      profileId: newProfile.id.toString(),
      name: "Vinícius Gomes De Mello",
      position: "Vice-Presidente da LAES",
      attachmentId: "new-attachment",
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryProfilesRepository.items[0]).toMatchObject({
      name: "Vinícius Gomes De Mello",
      position: "Vice-Presidente da LAES",
    });
    expect(inMemoryProfilesRepository.items[0].attachmentId.toString()).toBe(
      "new-attachment",
    );
  });

  it("should be able to edit a profile partially (PATCH)", async () => {
    const newProfile = makeProfile(
      {
        authorId: new UniqueEntityID("author-1"),
        name: "Vinícius Gomes",
        position: "Membro",
        attachmentId: new UniqueEntityID("old-attachment"),
      },
      new UniqueEntityID("profile-1"),
    );

    await inMemoryProfilesRepository.create(newProfile);

    const result = await sut.execute({
      profileId: newProfile.id.toString(),
      name: "Vinícius",
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryProfilesRepository.items[0]).toMatchObject({
      name: "Vinícius",
      position: "Membro",
    });

    expect(inMemoryProfilesRepository.items[0].attachmentId.toString()).toBe(
      "old-attachment",
    );
  });

  it("should not be able to edit a non-existing profile", async () => {
    const result = await sut.execute({
      profileId: "profile-fantasma",
      name: "Novo Nome",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
