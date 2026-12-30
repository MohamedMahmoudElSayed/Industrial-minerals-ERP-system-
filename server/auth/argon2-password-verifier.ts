import type { PasswordVerifier } from "./auth-service.ts";

export interface Argon2idEngine {
  /** Compatible with the maintained npm "argon2" package API. */
  hash(
    password: string,
    options: {
      type: 2;
      memoryCost: number;
      timeCost: number;
      parallelism: number;
      hashLength: number;
    },
  ): Promise<string>;
  verify(encodedHash: string, password: string): Promise<boolean>;
}

export interface Argon2idOptions {
  dummyHash: string;
  memoryCost?: number;
  timeCost?: number;
  parallelism?: number;
  hashLength?: number;
}

/**
 * Argon2id adapter. The engine is injected so this module remains testable
 * without loading native binaries in browser/build environments. Production
 * composition must inject the maintained "argon2" Node package.
 */
export class Argon2idPasswordVerifier implements PasswordVerifier {
  readonly dummyHash: string;
  private readonly parameters: {
    type: 2;
    memoryCost: number;
    timeCost: number;
    parallelism: number;
    hashLength: number;
  };

  constructor(
    private readonly engine: Argon2idEngine,
    options: Argon2idOptions,
  ) {
    if (!options.dummyHash.startsWith("$argon2id$")) {
      throw new Error("A pre-generated Argon2id dummy hash is required");
    }

    this.parameters = {
      type: 2,
      memoryCost: options.memoryCost ?? 65536,
      timeCost: options.timeCost ?? 3,
      parallelism: options.parallelism ?? 1,
      hashLength: options.hashLength ?? 32,
    };

    if (!Number.isSafeInteger(this.parameters.memoryCost) ||
        this.parameters.memoryCost < 19456 ||
        !Number.isSafeInteger(this.parameters.timeCost) ||
        this.parameters.timeCost < 2 ||
        !Number.isSafeInteger(this.parameters.parallelism) ||
        this.parameters.parallelism < 1 ||
        !Number.isSafeInteger(this.parameters.hashLength) ||
        this.parameters.hashLength < 32) {
      throw new Error("Argon2id parameters are below the configured security floor");
    }

    this.dummyHash = options.dummyHash;
  }

  async hashPassword(password: string): Promise<string> {
    if (typeof password !== "string" || password.length < 12 || password.length > 1024) {
      throw new Error("Password must contain 12–1024 characters");
    }
    const encoded = await this.engine.hash(password, this.parameters);
    if (!encoded.startsWith("$argon2id$")) {
      throw new Error("Argon2 engine did not return an Argon2id PHC string");
    }
    return encoded;
  }

  async verify(encodedHash: string, candidate: string): Promise<boolean> {
    if (!encodedHash.startsWith("$argon2id$") ||
        typeof candidate !== "string" ||
        candidate.length === 0 ||
        candidate.length > 1024) {
      return false;
    }
    try {
      return await this.engine.verify(encodedHash, candidate);
    } catch {
      // Malformed or unsupported hashes must fail closed.
      return false;
    }
  }
}
