import { beforeAll, describe, expect, it } from "vitest";
import { FakeHasher } from "test/cryptography/fake-hasher";
import { FakeEncrypter } from "test/cryptography/fake-encrypter";
import { InMemoryMembersRepository } from "test/repositories/in-memory-members-repository";

import { makeMember } from "test/factory/make-member";
import { AuthenticateMemberUseCase } from "./authenticate-member";

let inMemoryMembersRepository: InMemoryMembersRepository;
let fakeHasher: FakeHasher;
let fakeEncrypter: FakeEncrypter;
let sut: AuthenticateMemberUseCase;

describe("Authenticate Member", () => {
  beforeAll(() => {
    inMemoryMembersRepository = new InMemoryMembersRepository();
    fakeHasher = new FakeHasher();
    fakeEncrypter = new FakeEncrypter();
    sut = new AuthenticateMemberUseCase(
      inMemoryMembersRepository,
      fakeHasher,
      fakeEncrypter,
    );
  });

  it("Should be able to authenticate a member", async () => {
    const member = makeMember({
      email: "johndoe@gmail.com",
      password: await fakeHasher.hash("123456"),
    });

    inMemoryMembersRepository.items.push(member);

    const result = await sut.execute({
      email: "johndoe@gmail.com",
      password: "123456",
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      accessToken: expect.any(String),
    });
  });
});
