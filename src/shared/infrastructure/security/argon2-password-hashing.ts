import * as argon2 from "argon2";
import type { PasswordHashingPort } from "../../application/ports/password-hashing.port.js";

export class Argon2PasswordHashing implements PasswordHashingPort {
  hash(password: string): Promise<string> {
    return argon2.hash(password);
  }

  verify(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }
}
