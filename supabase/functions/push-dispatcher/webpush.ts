// Zero-dependency Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID ES256)
// Uses standard WebCrypto (crypto.subtle) so it runs natively on Supabase Edge Runtime (Deno).

const textEncoder = new TextEncoder();

export interface WebPushSubscriptionData {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface VapidConfig {
  subject: string;
  publicKey: string;
  privateKey: CryptoKey;
}

export interface SendWebPushOptions {
  ttl?: number;
  urgency?: 'very-low' | 'low' | 'normal' | 'high';
  topic?: string;
}

export interface SendWebPushResult {
  ok: boolean;
  status: number;
  expired: boolean;
  errorText: string;
}

function asBufferSource(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  return new Uint8Array(bytes);
}

export function concatBytes(...arrays: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = arrays.reduce((sum, arr) => sum + arr.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.byteLength;
  }
  return out;
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (clean.length % 4)) % 4;
  const padded = clean + '='.repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function hkdfSha256(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  lengthBytes: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    asBufferSource(ikm),
    'HKDF',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: asBufferSource(salt),
      info: asBufferSource(info),
    },
    keyMaterial,
    lengthBytes * 8,
  );
  return new Uint8Array(derived);
}

export async function importVapidPrivateKey(
  publicKeyB64Url: string,
  privateKeyB64Url: string,
): Promise<CryptoKey> {
  const pubBytes = base64UrlDecode(publicKeyB64Url);
  if (pubBytes.byteLength !== 65 || pubBytes[0] !== 0x04) {
    throw new Error('VAPID_PUBLIC_KEY must be an uncompressed 65-byte P-256 point.');
  }

  const privBytes = base64UrlDecode(privateKeyB64Url);
  if (privBytes.byteLength !== 32) {
    throw new Error('VAPID_PRIVATE_KEY must be a 32-byte P-256 scalar.');
  }

  const jwk: JsonWebKey = {
    kty: 'EC',
    crv: 'P-256',
    x: base64UrlEncode(pubBytes.subarray(1, 33)),
    y: base64UrlEncode(pubBytes.subarray(33, 65)),
    d: base64UrlEncode(privBytes),
    ext: true,
  };

  return crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
}

export async function createVapidAuthHeader(
  endpoint: string,
  subject: string,
  publicKeyB64Url: string,
  privateKey: CryptoKey,
  expSeconds = 12 * 3600,
  nowEpochSeconds?: number,
): Promise<string> {
  const origin = new URL(endpoint).origin;
  const nowSec = nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const clampedExp = Math.max(60, Math.min(expSeconds, 24 * 3600 - 60));

  const headerPart = base64UrlEncode(
    textEncoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })),
  );
  const payloadPart = base64UrlEncode(
    textEncoder.encode(
      JSON.stringify({
        aud: origin,
        exp: nowSec + clampedExp,
        sub: subject,
      }),
    ),
  );

  const signingInput = `${headerPart}.${payloadPart}`;
  const signatureBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    textEncoder.encode(signingInput),
  );
  const signaturePart = base64UrlEncode(new Uint8Array(signatureBuf));
  return `vapid t=${signingInput}.${signaturePart}, k=${publicKeyB64Url}`;
}

const MAX_WEBPUSH_PLAINTEXT_BYTES = 3993;

const ALLOWED_PUSH_EXACT_HOSTS = new Set([
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
  'updates-autopush.stage.mozaws.net',
  'updates-autopush.dev.mozaws.net',
]);

const ALLOWED_PUSH_HOST_SUFFIXES = [
  '.push.apple.com',
  '.notify.windows.com',
  '.push.samsungosp.com',
  '.push.services.mozilla.com',
  '.webpush.naver.com',
  '.push.opera.com',
  '.push.brave.com',
  '.push.vivaldi.com',
];

export function isAllowedWebPushEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(String(endpoint || '').trim());
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  if (url.port && url.port !== '443') return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (!host) return false;
  if (ALLOWED_PUSH_EXACT_HOSTS.has(host)) return true;
  return ALLOWED_PUSH_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix) && host.length > suffix.length);
}

export async function encryptWebPushPayload(
  plaintext: Uint8Array,
  uaPublicB64Url: string,
  authB64Url: string,
  testOverrides?: {
    salt?: Uint8Array;
    asKeyPair?: CryptoKeyPair;
  },
): Promise<Uint8Array<ArrayBuffer>> {
  if (plaintext.byteLength > MAX_WEBPUSH_PLAINTEXT_BYTES) {
    throw new Error('Web Push payload exceeds 4096-byte RFC 8291 limit.');
  }
  const uaPublicBytes = base64UrlDecode(uaPublicB64Url);
  if (uaPublicBytes.byteLength !== 65 || uaPublicBytes[0] !== 0x04) {
    throw new Error('Invalid subscriber p256dh public key.');
  }

  const authSecret = base64UrlDecode(authB64Url);
  if (authSecret.byteLength !== 16) {
    throw new Error('Invalid subscriber auth secret.');
  }

  const asKeyPair =
    testOverrides?.asKeyPair ??
    (await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits'],
    ));

  const asPublicRaw = new Uint8Array(
    await crypto.subtle.exportKey('raw', asKeyPair.publicKey),
  );

  const uaCryptoKey = await crypto.subtle.importKey(
    'raw',
    asBufferSource(uaPublicBytes),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );

  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: uaCryptoKey },
      asKeyPair.privateKey,
      256,
    ),
  );

  // RFC 8291 Section 3.3: IKM derivation
  const keyInfo = concatBytes(
    textEncoder.encode('WebPush: info\0'),
    uaPublicBytes,
    asPublicRaw,
  );
  const ikm = await hkdfSha256(authSecret, sharedSecret, keyInfo, 32);

  // RFC 8291 Section 3.4 / RFC 8188: CEK & NONCE derivation
  const salt = testOverrides?.salt
    ? asBufferSource(testOverrides.salt)
    : crypto.getRandomValues(new Uint8Array(16));
  if (salt.byteLength !== 16) {
    throw new Error('RFC 8291 salt must be 16 bytes.');
  }

  const cekInfo = textEncoder.encode('Content-Encoding: aes128gcm\0');
  const nonceInfo = textEncoder.encode('Content-Encoding: nonce\0');
  const cekBytes = await hkdfSha256(salt, ikm, cekInfo, 16);
  const nonceBytes = await hkdfSha256(salt, ikm, nonceInfo, 12);

  const aesKey = await crypto.subtle.importKey(
    'raw',
    cekBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt'],
  );

  // Final record delimiter 0x02 (RFC 8188)
  const paddedRecord = concatBytes(plaintext, new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: nonceBytes,
        tagLength: 128,
      },
      aesKey,
      paddedRecord,
    ),
  );

  // 86-byte aes128gcm content coding header: salt(16) + rs(4) + idlen(1) + keyid(65)
  const header = new Uint8Array(16 + 4 + 1 + asPublicRaw.byteLength);
  header.set(salt, 0);
  const headerView = new DataView(header.buffer);
  headerView.setUint32(16, 4096, false);
  header[20] = asPublicRaw.byteLength;
  header.set(asPublicRaw, 21);

  return concatBytes(header, ciphertext);
}

export async function sendWebPush(
  subscription: WebPushSubscriptionData,
  payloadObj: Record<string, unknown>,
  vapid: VapidConfig,
  options: SendWebPushOptions = {},
): Promise<SendWebPushResult> {
  if (!isAllowedWebPushEndpoint(subscription.endpoint)) {
    return {
      ok: false,
      status: 400,
      expired: false,
      errorText: 'Unsupported push endpoint host',
    };
  }
  const plaintext = textEncoder.encode(JSON.stringify(payloadObj));
  const encryptedBody = await encryptWebPushPayload(
    plaintext,
    subscription.p256dh,
    subscription.auth,
  );
  const authorization = await createVapidAuthHeader(
    subscription.endpoint,
    vapid.subject,
    vapid.publicKey,
    vapid.privateKey,
  );

  const ttl = Math.max(1, Math.round(options.ttl ?? 300));
  const headers: Record<string, string> = {
    Authorization: authorization,
    'Content-Type': 'application/octet-stream',
    'Content-Encoding': 'aes128gcm',
    TTL: String(ttl),
    Urgency: options.urgency ?? 'high',
  };
  if (options.topic) {
    headers.Topic = options.topic.replace(/[^A-Za-z0-9\-_]/g, '').slice(0, 32);
  }

  const res = await fetch(subscription.endpoint, {
    method: 'POST',
    headers,
    body: encryptedBody,
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  });

  if (res.status >= 300 && res.status < 400) {
    await res.body?.cancel().catch(() => {});
    return {
      ok: false,
      status: res.status,
      expired: false,
      errorText: `HTTP ${res.status} redirect rejected`,
    };
  }

  if (res.ok) {
    await res.body?.cancel().catch(() => {});
    return {
      ok: true,
      status: res.status,
      expired: false,
      errorText: '',
    };
  }

  const errorText = (await res.text().catch(() => '')).slice(0, 300);
  return {
    ok: false,
    status: res.status,
    expired: res.status === 404 || res.status === 410,
    errorText: errorText || `HTTP ${res.status}`,
  };
}

const textDecoder = new TextDecoder();

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signActionToken(
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const payloadB64 = base64UrlEncode(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64));
  const sigB64 = base64UrlEncode(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

export async function verifyActionToken<T extends Record<string, unknown>>(
  token: string,
  secret: string,
): Promise<T | null> {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payloadB64, sigB64] = parts;

  try {
    const key = await importHmacKey(secret);
    const sigBytes = base64UrlDecode(sigB64);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      textEncoder.encode(payloadB64),
    );
    if (!ok) return null;

    const parsed = JSON.parse(textDecoder.decode(base64UrlDecode(payloadB64))) as T;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
