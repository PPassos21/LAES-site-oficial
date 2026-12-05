import { Either, right } from "@/core/either";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { Profile } from "@domain/portal/enterprise/entities/profile";
import { Injectable } from "@nestjs/common";
import { ProfilesRepository } from "../../repositories/profiles-repository";

interface CreateProfileControllerRequest {
  authorId: string;
  name: string;
  position: string;
  attachmentId: string;
}

type CreateProfileControllerResponse = Either<null, { profile: Profile }>;

@Injectable()
export class CreateProfileUseCase {
  constructor(private profilesRepository: ProfilesRepository) {}

  async execute({
    authorId,
    name,
    position,
    attachmentId,
  }: CreateProfileControllerRequest): Promise<CreateProfileControllerResponse> {
    const profile = Profile.create({
      authorId: new UniqueEntityID(authorId),
      name,
      position,
      attachmentId: new UniqueEntityID(attachmentId),
    });

    await this.profilesRepository.create(profile);

    return right({
      profile,
    });
  }
}
