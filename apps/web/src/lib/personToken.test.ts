// @vitest-environment node
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { beforeAll, describe, expect, it } from 'vitest';
import { personTokenConfig, verifyPersonToken } from './personToken';

const ISSUER = 'https://auth.example.test/application/o/dash/';
const config = { issuers: [ISSUER], audiences: ['dash-client'] };
let token: (aud?: string) => Promise<string>;
let keys: () => ReturnType<typeof createLocalJWKSet>;

beforeAll(async () => {
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const set = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }] });
  keys = () => set;
  token = (aud = 'dash-client') =>
    new SignJWT({ sub: 'person-1' })
      .setProtectedHeader({ alg: 'RS256', kid: 'k' })
      .setIssuer(ISSUER)
      .setAudience(aud)
      .setExpirationTime('5m')
      .sign(privateKey);
});

describe('person tokens', () => {
  it("accepts the dashboard's token for a person and returns who they are", async () => {
    expect(await verifyPersonToken(await token(), config, keys)).toBe('person-1');
  });
  it('rejects a token meant for another app', async () => {
    expect(await verifyPersonToken(await token('other'), config, keys)).toBeNull();
  });
  it('is off unless configured', () => {
    expect(personTokenConfig({} as NodeJS.ProcessEnv)).toBeNull();
  });
});
