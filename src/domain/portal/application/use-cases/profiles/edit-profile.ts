import { Either, left, right } from "@/core/either";
import { Injectable } from "@nestjs/common";
import { UniqueEntityID } from "@/core/entities/unique-entity-id"
import { Profile } from "@domain/portal/enterprise/entities/profile";
import { ProfilesRepository } from "../../repositories/profiles-repository";
import { ResourceNotFoundError } from "../../errors/resource-not-found-error";

interface EditProfileUseCaseRequest {
  profileId: string;
  name?: string;
  position?: string;
  attachmentId?: string;
}

type EditProfileUseCaseResponse = Either<
  ResourceNotFoundError,
  { profile: Profile }
>;

@Injectable()
export class EditProfileUseCase {
  constructor(private profilesRepository: ProfilesRepository) {}

  async execute({
    profileId,
    name,
    position,
    attachmentId,
  }: EditProfileUseCaseRequest): Promise<EditProfileUseCaseResponse> {
    const profile = await this.profilesRepository.findById(profileId);

    if (!profile) {
      return left(new ResourceNotFoundError());
    }

    profile.name = name ?? profile.name;
    profile.position = position ?? profile.position;
    profile.attachmentId = attachmentId
      ? new UniqueEntityID(attachmentId)
      : profile.attachmentId;

    await this.profilesRepository.save(profile);

    return right({
      profile,
    });
  }
}
