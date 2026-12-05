import { Injectable } from "@nestjs/common";
import { CacheRepository } from "../cache-repository";
import { RedisService } from "./redis.service";

@Injectable()
export class RedisCacheRepository implements CacheRepository {
  constructor(private redis: RedisService) {}

  async set(key: string, value: string): Promise<void> {
    await this.redis.set(key, value, "EX", 60 * 15); // 15 min
  }

  get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }
  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async deleteByPattern(pattern: string): Promise<void> {
    const stream = this.redis.scanStream({
      match: pattern,
      count: 100, // Busca de 100 em 100 chaves para não pesar
    });

    return new Promise((resolve, reject) => {
      stream.on("data", async (keys: string[]) => {
        if (keys.length > 0) {
          // Pausa a stream enquanto apaga o lote atual
          stream.pause();

          // Usa um pipeline para disparar o delete de várias chaves de uma vez
          const pipeline = this.redis.pipeline();
          keys.forEach((key) => pipeline.del(key));
          await pipeline.exec();

          // Retoma a stream
          stream.resume();
        }
      });

      stream.on("end", () => resolve());
      stream.on("error", (err) => reject(err));
    });
  }
}
