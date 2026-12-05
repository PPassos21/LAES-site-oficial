import { Either, left, right } from "@/core/either";

import { Injectable } from "@nestjs/common";
import { WrongCredentialsError } from "../../errors/wrong-credentials-error";
import { MembersRepository } from "../../repositories/members-repository";
import { HashComparer } from "../../cryptography/hash-compare";
import { Encrypter } from "../../cryptography/encrypter";

interface AuthenticateMemberUseCaseRequest {
  email: string;
  password: string;
}

type AuthenticateMemberUseCaseResponse = Either<
  WrongCredentialsError,
  { accessToken: string }
>;

@Injectable()
export class AuthenticateMemberUseCase {
  constructor(
    private membersRepository: MembersRepository,
    private hashCompare: HashComparer,
    private encrypter: Encrypter,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateMemberUseCaseRequest): Promise<AuthenticateMemberUseCaseResponse> {
    const member = await this.membersRepository.findByEmail(email);

    if (!member) {
      return left(new WrongCredentialsError());
    }

    const isPasswordValid = await this.hashCompare.compare(
      password,
      member.password,
    );

    if (!isPasswordValid) {
      return left(new WrongCredentialsError());
    }

    const accessToken = await this.encrypter.encrypt({
      sub: member.id.toString(),
    });

    return right({
      accessToken,
    });
  }
}
