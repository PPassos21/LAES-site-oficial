import { InMemoryProfilesRepository } from "test/repositories/in-memory-profiles-repository";
import { beforeEach, describe, expect, it } from "vitest";
import { makeProfile } from "test/factory/make-profile";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { DeleteProfileUseCase } from "./delete-profile";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryProfilesRepository: InMemoryProfilesRepository;
let sut: DeleteProfileUseCase;

describe("Delete Profile", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryProfilesRepository = new InMemoryProfilesRepository(
      inMemoryAttachmentsRepository,
    );
    sut = new DeleteProfileUseCase(inMemoryProfilesRepository);
  });

  it("should be able to delete a profile", async () => {
    const newProfile = makeProfile({}, new UniqueEntityID("12345"));

    await inMemoryProfilesRepository.create(newProfile);

    const result = await sut.execute({
      profileId: newProfile.id.toString(),
    });

    expect(result.isRight()).toBe(true);
  });

  it("should not be able to delete a profile that does not exist", async () => {
    const newProfile = makeProfile({}, new UniqueEntityID("12345"));

    await inMemoryProfilesRepository.create(newProfile);

    const result = await sut.execute({
      profileId: "1",
    });

    expect(result.isLeft()).toBe(true);
  });
});
