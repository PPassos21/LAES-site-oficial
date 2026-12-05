import { ProfilesRepository } from "@/domain/portal/application/repositories/profiles-repository";
import { Profile } from "@/domain/portal/enterprise/entities/profile";
import { ProfileWithAnexo } from "@domain/portal/enterprise/entities/value-objects/profile-with-anexo";
import { InMemoryAttachmentsRepository } from "./in-memory-attachment-repository";

export class InMemoryProfilesRepository implements ProfilesRepository {
  public items: Profile[] = [];

  constructor(private attachmentsRepository: InMemoryAttachmentsRepository) {}

  async findById(id: string): Promise<Profile | null> {
    const profile = this.items.find((item) => item.id.toString() === id);

    if (!profile) {
      return null;
    }

    return profile;
  }

  async findMany(page: number): Promise<Profile[]> {
    const profiles = this.items.slice((page - 1) * 20, page * 20);

    return profiles;
  }

  async findManyWithAnexo(page: number): Promise<ProfileWithAnexo[]> {
    const profiles = this.items
      .slice((page - 1) * 20, page * 20)
      .map((profile) => {
        const attachment = this.attachmentsRepository.items.find(
          (attachment) => {
            return attachment.id.equals(profile.attachmentId);
          },
        );

        if (!attachment) {
          throw new Error(
            `Attachment with ID ${profile.attachmentId.toString()} does not exist.`,
          );
        }

        return ProfileWithAnexo.create({
          profileId: profile.id,
          authorId: profile.authorId,
          name: profile.name,
          position: profile.position,
          attachment: {
            id: attachment.id,
            title: attachment.title,
            url: attachment.url,
          },
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt,
        });
      });

    return profiles;
  }

  async create(profile: Profile): Promise<void> {
    this.items.push(profile);
  }

  async save(profile: Profile): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === profile.id);

    this.items[itemIndex] = profile;
  }

  async delete(profile: Profile): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === profile.id);

    this.items.splice(itemIndex, 1);
  }
}
