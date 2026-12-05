import {
  BadRequestException,
  ConflictException,
  UsePipes,
} from "@nestjs/common";
import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import z from "zod";
import { MemberAlreadyExistsError } from "@domain/portal/application/errors/member-already-exists-error";
import { Public } from "@infra/auth/public";
import { RegisterMemberUseCase } from "@domain/portal/application/use-cases/accounts/register-member";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";

const createdAccountBodySchema = z.object({
  name: z.string(),
  email: z.email(),
  password: z.string(),
});

type CreatedAccountBodySchema = z.infer<typeof createdAccountBodySchema>;

@Controller("/accounts")
@Public()
export class CreateAccountController {
  constructor(private registerMemberUseCase: RegisterMemberUseCase) {}

  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createdAccountBodySchema))
  async handle(@Body() body: CreatedAccountBodySchema) {
    const { name, email, password } = body;

    const result = await this.registerMemberUseCase.execute({
      name,
      email,
      password,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case MemberAlreadyExistsError:
          throw new ConflictException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }
  }
}
