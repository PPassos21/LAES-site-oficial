import { Module } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";
import { MembersRepository } from "@domain/portal/application/repositories/members-repository";
import { PrismaMembersRepository } from "./prisma/repositories/prisma-members-repository";
import { ProfilesRepository } from "@domain/portal/application/repositories/profiles-repository";
import { PrismaProfilesRepository } from "./prisma/repositories/prisma-profiles-repository";
import { EventsRepository } from "@domain/portal/application/repositories/events-repository";
import { PrismaEventsRepository } from "./prisma/repositories/prisma-events-repository";
import { EventSubscriptionsRepository } from "@domain/portal/application/repositories/event-subscriptions-repository";
import { PrismaEventSubscriptionsRepository } from "./prisma/repositories/prisma-event-subscriptions-repository";
import { AttachmentsRepository } from "@domain/portal/application/repositories/attachments-repository";
import { PrismaAttachmentsRepository } from "./prisma/repositories/prisma-attachments-repository";
import { EventAttachmentsRepository } from "@domain/portal/application/repositories/event-attachments-repository";
import { PrismaEventAttachmentsRepository } from "./prisma/repositories/prisma-event-attachments-repository";
import { CacheModule } from "@infra/cache/cache.module";

@Module({
  imports: [CacheModule],
  providers: [
    PrismaService,
    {
      provide: MembersRepository,
      useClass: PrismaMembersRepository,
    },
    {
      provide: ProfilesRepository,
      useClass: PrismaProfilesRepository,
    },
    {
      provide: EventsRepository,
      useClass: PrismaEventsRepository,
    },
    {
      provide: EventAttachmentsRepository,
      useClass: PrismaEventAttachmentsRepository,
    },
    {
      provide: EventSubscriptionsRepository,
      useClass: PrismaEventSubscriptionsRepository,
    },
    {
      provide: AttachmentsRepository,
      useClass: PrismaAttachmentsRepository,
    },
  ],
  exports: [
    PrismaService,
    MembersRepository,
    ProfilesRepository,
    EventsRepository,
    EventAttachmentsRepository,
    EventSubscriptionsRepository,
    AttachmentsRepository,
  ],
})
export class DatabaseModule {}
