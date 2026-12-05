import { Either, left, right } from "@/core/either";
import { Member } from "../../../enterprise/entities/member";
import { MembersRepository } from "../../repositories/members-repository";
import { MemberAlreadyExistsError } from "../../errors/member-already-exists-error";
import { HashGenerator } from "../../cryptography/hash-generator";
import { Injectable } from "@nestjs/common";

interface RegisterMemberUseCaseRequest {
  name: string;
  email: string;
  password: string;
}

type RegisterMemberUseCaseResponse = Either<
  MemberAlreadyExistsError,
  { member: Member }
>;

@Injectable()
export class RegisterMemberUseCase {
  constructor(
    private membersRepository: MembersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    name,
    email,
    password,
  }: RegisterMemberUseCaseRequest): Promise<RegisterMemberUseCaseResponse> {
    const memberWithSameEmail = await this.membersRepository.findByEmail(email);

    if (memberWithSameEmail) {
      return left(new MemberAlreadyExistsError(email));
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    const member = Member.create({ name, email, password: hashedPassword });

    await this.membersRepository.create(member);

    return right({ member });
  }
}
