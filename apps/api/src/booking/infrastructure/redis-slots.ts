// infrastructure/redis-slots.ts
import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';
import type { Hold, SlotsStore } from '../domain/slots';

// KEYS: held, expiry, holds. ARGV[1]: now
const RELEASE = `
for _, id in ipairs(redis.call('ZRANGEBYSCORE', KEYS[2], '-inf', ARGV[1], 'LIMIT', 0, 100)) do
  local raw = redis.call('HGET', KEYS[3], id)
  if raw then
    local h = cjson.decode(raw)
    redis.call('HINCRBY', KEYS[1], h.tier, -h.pax)
  end
  redis.call('HDEL', KEYS[3], id)
  redis.call('ZREM', KEYS[2], id)
end
`;

// ARGV: now, expiry, id, json, tier, pax, unreserved
const HOLD =
  RELEASE +
  `
local held = tonumber(redis.call('HGET', KEYS[1], ARGV[5]) or '0')
if held + tonumber(ARGV[6]) > tonumber(ARGV[7]) then return 0 end
redis.call('HINCRBY', KEYS[1], ARGV[5], ARGV[6])
redis.call('HSET', KEYS[3], ARGV[3], ARGV[4])
redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
return 1
`;

// safe to repeat
const REMOVE = `
local raw = redis.call('HGET', KEYS[3], ARGV[1])
if not raw then return 0 end
local h = cjson.decode(raw)
redis.call('HINCRBY', KEYS[1], h.tier, -h.pax)
redis.call('HDEL', KEYS[3], ARGV[1])
redis.call('ZREM', KEYS[2], ARGV[1])
return 1
`;

@Injectable()
export class RedisSlotsStore implements SlotsStore, OnModuleDestroy {
  private readonly redis = new Redis(
    process.env.REDIS_URL ?? 'redis://localhost:6379',
  );

  private keys(eventId: string) {
    return ['held', 'expiry', 'holds'].map((n) => `booking:{${eventId}}:${n}`);
  }

  async releaseExpired(eventId: string) {
    await this.redis.eval(RELEASE, 3, ...this.keys(eventId), Date.now());
  }

  async heldSeats(eventId: string) {
    const raw = await this.redis.hgetall(this.keys(eventId)[0]);
    return Object.fromEntries(
      Object.entries(raw).map(([id, n]) => [id, Number(n)]),
    );
  }

  async holdSlot(h: Hold, unreserved: number) {
    const ok = await this.redis.eval(
      HOLD,
      3,
      ...this.keys(h.eventId),
      Date.now(),
      Date.parse(h.expiresAt),
      h.id,
      JSON.stringify(h),
      h.tier,
      h.pax,
      unreserved,
    );
    return ok === 1;
  }

  async findHold(eventId: string, holdId: string) {
    const raw = await this.redis.hget(this.keys(eventId)[2], holdId);
    const hold = raw ? (JSON.parse(raw) as Hold) : null;
    return hold && new Date(hold.expiresAt) > new Date() ? hold : null;
  }

  async removeHold(eventId: string, holdId: string) {
    await this.redis.eval(REMOVE, 3, ...this.keys(eventId), holdId);
  }

  async claimIdempotencyKey(key: string, requestHash: string) {
    const name = `booking:idem:${key}`;
    if (await this.redis.set(name, requestHash, 'EX', 86_400, 'NX'))
      return true;
    return (await this.redis.get(name)) === requestHash;
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }
}
