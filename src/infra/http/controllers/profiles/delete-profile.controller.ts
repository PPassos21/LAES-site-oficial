import { DeleteProfileUseCase } from "@domain/portal/application/use-cases/profiles/delete-profile";
import {
  BadRequestException,
  Controller,
  Delete,
  HttpCode,
  Param,
} from "@nestjs/common";

@Controller("/profiles")
export class DeleteProfileController {
  constructor(private deleteProfileUseCase: DeleteProfileUseCase) {}

  @Delete("/:id")
  @HttpCode(204)
  async handle(@Param("id") profileId: string) {
    const result = await this.deleteProfileUseCase.execute({
      profileId,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }
  }
}
