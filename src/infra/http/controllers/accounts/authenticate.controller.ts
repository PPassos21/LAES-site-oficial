import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UnauthorizedException,
  UsePipes,
} from "@nestjs/common";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";
import z from "zod";
import { WrongCredentialsError } from "@domain/portal/application/errors/wrong-credentials-error";
import { Public } from "@infra/auth/public"
import { AuthenticateMemberUseCase } from "@domain/portal/application/use-cases/accounts/authenticate-member";

const authenticateBodySchema = z.object({
  email: z.email(),
  password: z.string(),
});

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

@Controller("/sessions")
@Public()
export class AuthenticateController {
  constructor(private authenticateMemberUseCase: AuthenticateMemberUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { email, password } = body;

    const result = await this.authenticateMemberUseCase.execute({
      email,
      password,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case WrongCredentialsError:
          throw new UnauthorizedException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    console.log("console.log:::"+ result.value);

    const { accessToken } = result.value;

    return {
      access_token: accessToken,
    };
  }
}
