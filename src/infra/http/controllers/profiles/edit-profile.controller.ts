import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Param,
  Put,
} from "@nestjs/common";
import { ZodValidationPipe } from "@/infra/http/pipes/zod-validation-pipe";
import { z } from "zod";
import { EditProfileUseCase } from "@domain/portal/application/use-cases/profiles/edit-profile";

const editProfileBodySchema = z.object({
  name: z.string().optional(),
  position: z.string().optional(),
  attachmentId: z.uuid().optional(),
});

type EditProfileBodySchema = z.infer<typeof editProfileBodySchema>;

const bodyValidationPipe = new ZodValidationPipe(editProfileBodySchema);

@Controller("/profiles")
export class EditProfileController {
  constructor(private editProfileUseCase: EditProfileUseCase) {}

  @Put("/:id")
  @HttpCode(204)
  async handle(
    @Body(bodyValidationPipe) body: EditProfileBodySchema,
    @Param("id") profileId: string,
  ) {
    const { name, position, attachmentId } = body;

    const result = await this.editProfileUseCase.execute({
      profileId,
      name,
      position,
      attachmentId,
    });

    if (result.isLeft()) {
      const error = result.value;
      throw new BadRequestException(error.message);
    }
  }
}
