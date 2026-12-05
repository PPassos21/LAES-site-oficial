import { PrismaService } from "../prisma.service";
import { PrismaAttachmentMapper } from "../mappers/prisma-attachment-mapper";
import { Injectable } from "@nestjs/common";
import { Attachment } from "@domain/portal/enterprise/entities/attachment";
import { AttachmentsRepository } from "@domain/portal/application/repositories/attachments-repository";

@Injectable()
export class PrismaAttachmentsRepository implements AttachmentsRepository {
  constructor(private prisma: PrismaService) {}

  async create(attachment: Attachment): Promise<void> {
    const data = PrismaAttachmentMapper.toPrisma(attachment);

    this.prisma.attachment.create({
      data,
    });
  }
}
