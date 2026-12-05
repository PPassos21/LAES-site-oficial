import { Either, right } from "@/core/either";
import { ProfileWithAnexo } from "@domain/portal/enterprise/entities/value-objects/profile-with-anexo";
import { Injectable } from "@nestjs/common";
import { ProfilesRepository } from "../../repositories/profiles-repository";

interface FetchProfilesUseCaseRequest {
  page: number;
}

type FetchProfilesUseCaseResponse = Either<
  null,
  { profiles: ProfileWithAnexo[] }
>;

@Injectable()
export class FetchProfilesUseCase {
  constructor(private profilesRepository: ProfilesRepository) {}

  async execute({
    page,
  }: FetchProfilesUseCaseRequest): Promise<FetchProfilesUseCaseResponse> {
    const profiles = await this.profilesRepository.findManyWithAnexo(page);

    return right({
      profiles,
    });
  }
}
