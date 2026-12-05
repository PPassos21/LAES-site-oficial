import { Injectable } from "@nestjs/common";
import { ProfilesRepository } from "@domain/portal/application/repositories/profiles-repository";
import { PrismaService } from "../prisma.service";
import { Profile } from "@domain/portal/enterprise/entities/profile";
import { ProfileWithAnexo } from "@domain/portal/enterprise/entities/value-objects/profile-with-anexo";
import { PrismaProfileMapper } from "../mappers/prisma-profile-mapper";
import { PrismaProfileWithAnexoMapper } from "../mappers/prisma-profile-with-anexo-mapper";
import { CacheRepository } from "@infra/cache/cache-repository";

@Injectable()
export class PrismaProfilesRepository implements ProfilesRepository {
  constructor(
    private prisma: PrismaService,
    private cacheRepository: CacheRepository,
  ) {}

  async findById(id: string): Promise<Profile | null> {
    const profile = await this.prisma.profile.findUnique({
      where: {
        id,
      },
    });

    if (!profile) {
      return null;
    }

    return PrismaProfileMapper.toDomain(profile);
  }

  async findMany(page: number): Promise<Profile[]> {
    const profiles = await this.prisma.profile.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
      skip: (page - 1) * 20,
    });

    return profiles.map(PrismaProfileMapper.toDomain);
  }

  async findManyWithAnexo(page: number): Promise<ProfileWithAnexo[]> {
    const cacheKey = `profiles:with-anexo:page:${page}`;
    const cacheHit = await this.cacheRepository.get(cacheKey);

    if (cacheHit) {
      const cacheData = JSON.parse(cacheHit);
      return cacheData.map(PrismaProfileWithAnexoMapper.toDomain);
    }

    const profiles = await this.prisma.profile.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        attachment: true,
      },
      take: 20,
      skip: (page - 1) * 20,
    });

    await this.cacheRepository.set(cacheKey, JSON.stringify(profiles));

    return profiles.map(PrismaProfileWithAnexoMapper.toDomain);
  }

  async create(profile: Profile): Promise<void> {
    const data = PrismaProfileMapper.toPrisma(profile);

    await this.prisma.profile.create({
      data,
    });
  }

  async save(profile: Profile): Promise<void> {
    const data = PrismaProfileMapper.toPrisma(profile);

    await this.prisma.profile.update({
      where: {
        id: profile.id.toString(),
      },
      data,
    });

    await this.cacheRepository.deleteByPattern(`profiles:with-anexo:page:*`);
  }

  async delete(profile: Profile): Promise<void> {
    await this.prisma.profile.delete({
      where: {
        id: profile.id.toString(),
      },
    });
  }
}
