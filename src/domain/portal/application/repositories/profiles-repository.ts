import { Profile } from "../../enterprise/entities/profile";
import { ProfileWithAnexo } from "../../enterprise/entities/value-objects/profile-with-anexo";

export abstract class ProfilesRepository {
  abstract findById(id: string): Promise<Profile | null>;
  abstract findMany(page: number): Promise<Profile[]>;
  
  abstract findManyWithAnexo(page: number): Promise<ProfileWithAnexo[]>;

  abstract create(profile: Profile): Promise<void>;
  abstract save(profile: Profile): Promise<void>;
  abstract delete(profile: Profile): Promise<void>;
}