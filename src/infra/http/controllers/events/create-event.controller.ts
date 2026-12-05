import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import z from "zod";
import { CurrentUser } from "@infra/auth/current-user-decorator";
import type { UserPayload } from "@infra/auth/jwt.strategy";
import { CreateEventUseCase } from "@domain/portal/application/use-cases/events/create-event";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";

const createEventBodySchema = z.object({
  title: z.string().min(3).max(50),
  description: z.string().max(200),
  category: z.string().max(50),
  location: z.string().max(50),
  startAt: z.string(),
  speakerName: z.string().optional(),
  vacancies: z.number().optional(),
  attachments: z.array(z.uuid()),
  mainAttachmentId: z.string().uuid().optional().nullable(),
});

type CreateEventBodySchema = z.infer<typeof createEventBodySchema>;

@Controller("/events")
export class CreateEventController {
  constructor(private createEventUseCase: CreateEventUseCase) {}

  @Post()
  async handle(
    @Body(new ZodValidationPipe(createEventBodySchema))
    body: CreateEventBodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const {
      title,
      description,
      category,
      location,
      startAt,
      speakerName,
      vacancies,
      attachments,
      mainAttachmentId,
    } = body;
    const userId = user.sub;

    const result = await this.createEventUseCase.execute({
      authorId: userId,
      title,
      description,
      category,
      location,
      startAt,
      speakerName,
      vacancies,
      attachmentsIds: attachments,
      mainAttachmentId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }
  }
}