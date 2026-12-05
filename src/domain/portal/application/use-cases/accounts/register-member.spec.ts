import {beforeEach, describe, expect, it} from "vitest"
import { FakeHasher } from "test/cryptography/fake-hasher";
import { InMemoryMembersRepository } from "test/repositories/in-memory-members-repository";
import { RegisterMemberUseCase } from "./register-member";

let inMemoryMembersRepository: InMemoryMembersRepository;
let fakeHasher: FakeHasher;
let sut: RegisterMemberUseCase;

describe("Register Member", () => {
  beforeEach(() => {
    inMemoryMembersRepository = new InMemoryMembersRepository();
    fakeHasher = new FakeHasher();
    sut = new RegisterMemberUseCase(inMemoryMembersRepository, fakeHasher);
  });

  it("should be able to register a new member", async () => {
    const result = await sut.execute({
      name: "John doe",
      email: "johndoe@gmail.com",
      password: "123456",
    });

    expect(result.isRight()).toBeTruthy();
    expect(result.value).toEqual({
      member: inMemoryMembersRepository.items[0],
    });
  });

  it("should hash password upon registration", async () => {
    const result = await sut.execute({
      name: "John doe",
      email: "johndoe@gmail.com",
      password: "123456",
    });

    const hashedPassword = await fakeHasher.hash("123456");

    expect(result.isRight).toBeTruthy();
    expect(inMemoryMembersRepository.items[0].password).toEqual(
      hashedPassword,
    );
  });
});
