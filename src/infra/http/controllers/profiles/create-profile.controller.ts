import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
} from "@nestjs/common";
import { CurrentUser } from "@/infra/auth/current-user-decorator";
import type { UserPayload } from "@infra/auth/jwt.strategy";
import { ZodValidationPipe } from "@/infra/http/pipes/zod-validation-pipe";
import { z } from "zod";
import { CreateProfileUseCase } from "@domain/portal/application/use-cases/profiles/create-profile";

const createProfileBodySchema = z.object({
  name: z.string(),
  position: z.string(),
  attachmentId: z.uuid(),
});

type CreateProfileBodySchema = z.infer<typeof createProfileBodySchema>;

@Controller("/profiles")
export class CreateProfileController {
  constructor(private createProfileUseCase: CreateProfileUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(new ZodValidationPipe(createProfileBodySchema))
    body: CreateProfileBodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { name, position, attachmentId } = body;
    const userId = user.sub;

    const result = await this.createProfileUseCase.execute({
      name,
      position,
      attachmentId,
      authorId: userId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }
  }
}
