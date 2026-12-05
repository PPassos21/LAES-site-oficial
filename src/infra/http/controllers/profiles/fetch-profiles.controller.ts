import { BadRequestException, Controller, Get, Query } from "@nestjs/common";
import { ZodValidationPipe } from "@/infra/http/pipes/zod-validation-pipe";
import { z } from "zod";
import { ProfileWithAnexoPresenter } from "../../presenters/profile-with-anexo-presenter";
import { Public } from "@infra/auth/public";
import { FetchProfilesUseCase } from "@domain/portal/application/use-cases/profiles/fetch-profiles";

const pageQueryParamsSchema = z
  .string()
  .optional()
  .default("1")
  .transform(Number)
  .pipe(z.number().min(1));

type PageQueryParamsSchema = z.infer<typeof pageQueryParamsSchema>;

@Controller("/profiles")
@Public()
export class FetchProfilesController {
  constructor(private fetchProfilesUseCase: FetchProfilesUseCase) {}

  @Get()
  async handle(
    @Query("page", new ZodValidationPipe(pageQueryParamsSchema))
    page: PageQueryParamsSchema,
  ) {
    const result = await this.fetchProfilesUseCase.execute({
      page,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }

    const { profiles } = result.value;

    return {
      profiles: profiles.map(ProfileWithAnexoPresenter.toHttp),
    };
  }
}
