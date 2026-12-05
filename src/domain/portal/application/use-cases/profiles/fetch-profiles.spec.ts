import { InMemoryProfilesRepository } from "test/repositories/in-memory-profiles-repository";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { InMemoryAttachmentsRepository } from "test/repositories/in-memory-attachment-repository";
import { FetchProfilesUseCase } from "./fetch-profiles";
import { makeAttachment } from "test/factory/make-attachment";
import { makeProfile } from "test/factory/make-profile";

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let inMemoryProfilesRepository: InMemoryProfilesRepository;
let sut: FetchProfilesUseCase; 

describe("Fetch Profiles Use Case", () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    inMemoryProfilesRepository = new InMemoryProfilesRepository(inMemoryAttachmentsRepository);

    sut = new FetchProfilesUseCase(inMemoryProfilesRepository);
  });

  it("should be able to fetch profiles with attachments", async () => {
    const attachment = makeAttachment(
      {
        title: "Foto do Vinícius",
        url: "https://minha-foto.com/vini.jpg",
      },
      new UniqueEntityID("attachment-1")
    );
    inMemoryAttachmentsRepository.items.push(attachment);

    const profile = makeProfile(
      {
        authorId: new UniqueEntityID("author-1"),
        name: "Vinícius Gomes",
        position: "Vice-Presidente",
        attachmentId: attachment.id, 
      },
      new UniqueEntityID("profile-1")
    );
    await inMemoryProfilesRepository.create(profile);

    const result = await sut.execute({ page: 1 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.profiles).toHaveLength(1);
    expect(result.value?.profiles[0]).toMatchObject({
      name: "Vinícius Gomes",
      position: "Vice-Presidente",
      attachment: {
        id: attachment.id,
        title: "Foto do Vinícius",
        url: "https://minha-foto.com/vini.jpg",
      },
    });
  });

  it("should be able to fetch paginated profiles", async () => {
    for (let i = 1; i <= 22; i++) {
      const attachment = makeAttachment(
        { title: `Foto ${i}`, url: `https://foto.com/${i}.jpg` },
        new UniqueEntityID(`attachment-${i}`)
      );
      inMemoryAttachmentsRepository.items.push(attachment);

      const profile = makeProfile(
        {
          authorId: new UniqueEntityID(`author-${i}`),
          name: `Membro ${i}`,
          position: "Membro",
          attachmentId: attachment.id,
        },
        new UniqueEntityID(`profile-${i}`)
      );
      await inMemoryProfilesRepository.create(profile);
    }

    const result = await sut.execute({ page: 2 });

    expect(result.isRight()).toBe(true);
    expect(result.value?.profiles).toHaveLength(2); // 

    expect(result.value?.profiles).toEqual([
      expect.objectContaining({ name: "Membro 21", attachment: expect.objectContaining({ title: "Foto 21" }) }),
      expect.objectContaining({ name: "Membro 22", attachment: expect.objectContaining({ title: "Foto 22" }) }),
    ]);
  });
});