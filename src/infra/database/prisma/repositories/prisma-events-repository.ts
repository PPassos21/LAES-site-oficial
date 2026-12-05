import { EventsRepository } from "@domain/portal/application/repositories/events-repository";
import { Event } from "@domain/portal/enterprise/entities/event";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { PrismaEventMapper } from "../mappers/prisma-event-mapper";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { EventAttachmentsRepository } from "@domain/portal/application/repositories/event-attachments-repository";
import { PrismaEventWithAnexoMapper } from "../mappers/prisma-event-with-anexo-mapper";
import { CacheRepository } from "@infra/cache/cache-repository";

@Injectable()
export class PrismaEventsRepository implements EventsRepository {
  constructor(
    private prisma: PrismaService,
    private eventAttachmentsRepository: EventAttachmentsRepository,
    private cacheRepository: CacheRepository,
  ) {}

  async findById(id: string): Promise<Event | null> {
    const event = await this.prisma.event.findUnique({
      where: {
        id,
      },
    });

    if (!event) {
      return null;
    }

    return PrismaEventMapper.toDomain(event);
  }

  async findBySlugWithAnexos(slug: string): Promise<EventWithAnexo | null> {
    const cacheHit = await this.cacheRepository.get(`event:${slug}:anexos`);

    if (cacheHit) {
      const cacheData = JSON.parse(cacheHit);

      return PrismaEventWithAnexoMapper.toDomain(cacheData);
    }

    const event = await this.prisma.event.findUnique({
      where: {
        slug,
      },
      include: {
        attachments: true,
      },
    });

    if (!event) {
      return null;
    }

    this.cacheRepository.set(`event:${slug}:anexos`, JSON.stringify(event));

    return PrismaEventWithAnexoMapper.toDomain(event);
  }

  async findByIdWithAnexos(id: string): Promise<EventWithAnexo | null> {
    const event = await this.prisma.event.findUnique({
      where: {
        id,
      },
      include: {
        attachments: true,
      },
    });

    if (!event) {
      return null;
    }

    return PrismaEventWithAnexoMapper.toDomain(event);
  }

  async findManyRecentWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const cacheHit = await this.cacheRepository.get(
      `events:recent:page:${page}`,
    );

    if (cacheHit) {
      const cacheData = JSON.parse(cacheHit);

      return cacheData.map(PrismaEventWithAnexoMapper.toDomain);
    }

    const events = await this.prisma.event.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
      skip: (page - 1) * 20,
      include: {
        attachments: true,
      },
    });

    await this.cacheRepository.set(
      `events:recent:page:${page}`,
      JSON.stringify(events),
    );

    return events.map(PrismaEventWithAnexoMapper.toDomain);
  }

  async findUpComingWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const cacheHit = await this.cacheRepository.get(
      `events:upcoming:page:${page}`,
    );

    if (cacheHit) {
      const cacheData = JSON.parse(cacheHit);

      return cacheData.map(PrismaEventWithAnexoMapper.toDomain);
    }

    const events = await this.prisma.event.findMany({
      where: {
        startAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        startAt: "asc",
      },
      take: 20,
      skip: (page - 1) * 20,
      include: {
        attachments: true,
      },
    });

    await this.cacheRepository.set(
      `events:upcoming:page:${page}`,
      JSON.stringify(events),
    );

    return events.map(PrismaEventWithAnexoMapper.toDomain);
  }

  async findPastWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const cacheHit = await this.cacheRepository.get(
      `events:past:page:${page}`,
    );

    if (cacheHit) {
      const cacheData = JSON.parse(cacheHit);

      return cacheData.map(PrismaEventWithAnexoMapper.toDomain);
    }

    const events = await this.prisma.event.findMany({
      where: {
        startAt: {
          lt: new Date(),
        },
      },
      orderBy: {
        startAt: "desc",
      },
      take: 20,
      skip: (page - 1) * 20,
      include: {
        attachments: true,
      },
    });

    await this.cacheRepository.set(
      `events:past:page:${page}`,
      JSON.stringify(events),
    );

    return events.map(PrismaEventWithAnexoMapper.toDomain);
  }

  async create(event: Event): Promise<void> {
    const data = PrismaEventMapper.toPrisma(event);

    await this.prisma.event.create({
      data,
    });

    await this.eventAttachmentsRepository.createMany(
      event.attachments.getItems(),
    );
  }
  async save(event: Event): Promise<void> {
    const data = PrismaEventMapper.toPrisma(event);

    await Promise.all([
      this.prisma.event.update({
        where: {
          id: event.id.toString(),
        },
        data,
      }),

      this.eventAttachmentsRepository.createMany(
        event.attachments.getNewItems(),
      ),

      this.eventAttachmentsRepository.deleteMany(
        event.attachments.getRemovedItems(),
      ),

      this.cacheRepository.delete(`event:${data.slug}:anexos`),
      this.cacheRepository.deleteByPattern(`events:recent:page:*`),
      this.cacheRepository.deleteByPattern(`events:upcoming:page:*`),
      this.cacheRepository.deleteByPattern(`events:past:page:*`),
    ]);
  }
  async delete(event: Event): Promise<void> {
    await this.eventAttachmentsRepository.deleteManyByEventId(
      event.id.toString(),
    );

    await this.prisma.event.delete({
      where: {
        id: event.id.toString(),
      },
    });
  }
}
