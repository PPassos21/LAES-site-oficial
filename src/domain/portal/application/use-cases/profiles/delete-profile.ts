import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { Injectable } from "@nestjs/common";
import { ProfilesRepository } from "../../repositories/profiles-repository";

interface DeleteProfileUseCaseRequest {
  profileId: string;
}

type DeleteProfileUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteProfileUseCase {
  constructor(private profilesRepository: ProfilesRepository) {}

  async execute({
    profileId,
  }: DeleteProfileUseCaseRequest): Promise<DeleteProfileUseCaseResponse> {
    const profile = await this.profilesRepository.findById(profileId);

    if (!profile) {
      return left(new ResourceNotFoundError());
    }

    await this.profilesRepository.delete(profile);

    return right(null);
  }
}
