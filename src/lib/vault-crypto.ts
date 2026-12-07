import gitpressConfig, { type AIProviderId } from "@config";

export interface IntegrationsVault {
  github: {
    repo: string;
    branch: string;
    token: string;
  };
  ai: {
    provider: AIProviderId;
    apiKey: string;
    model: string;
    ollamaBaseUrl: string;
  };
  social: {
    linkedin: {
      clientId: string;
      accessToken: string;
      authorUrn: string;
    };
    twitter: {
      apiKey: string;
      apiSecret: string;
      accessToken: string;
      accessSecret: string;
    };
    bluesky: {
      handle: string;
      appPassword: string;
    };
    mastodon: {
      instanceUrl: string;
      accessToken: string;
    };
    buttondown: {
      apiKey: string;
    };
  };
}

export const DEFAULT_VAULT: IntegrationsVault = {
  github: {
    repo: gitpressConfig.site.defaultRepo,
    branch: gitpressConfig.site.defaultBranch,
    token: "",
  },
  ai: {
    provider: "gemini",
    apiKey: "",
    model: "gemini-2.5-flash",
    ollamaBaseUrl: "http://localhost:11434",
  },
  social: {
    linkedin: {
      clientId: "",
      accessToken: "",
      authorUrn: "",
    },
    twitter: {
      apiKey: "",
      apiSecret: "",
      accessToken: "",
      accessSecret: "",
    },
    bluesky: {
      handle: "",
      appPassword: "",
    },
    mastodon: {
      instanceUrl: "https://mastodon.social",
      accessToken: "",
    },
    buttondown: {
      apiKey: "",
    },
  },
};

export interface EncryptedVaultEnvelope {
  v: 1;
  alg: "AES-GCM";
  iv: string;
  salt: string;
  ciphertext: string;
}

const VAULT_STORAGE_KEY = "gitpress.studio.vault.v1";
const DEVICE_KEY_STORAGE_KEY = "gitpress.studio.vault.device-seed.v1";

function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(base64, "base64"));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return globalThis.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 100_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptVaultData(
  vault: IntegrationsVault,
  passphrase: string
): Promise<EncryptedVaultEnvelope> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(vault));

  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plaintext
  );

  return {
    v: 1,
    alg: "AES-GCM",
    iv: toBase64(iv),
    salt: toBase64(salt),
    ciphertext: toBase64(new Uint8Array(encrypted)),
  };
}

export async function decryptVaultData(
  envelope: EncryptedVaultEnvelope,
  passphrase: string
): Promise<IntegrationsVault> {
  const salt = fromBase64(envelope.salt);
  const iv = fromBase64(envelope.iv);
  const ciphertext = fromBase64(envelope.ciphertext);
  const key = await deriveAesKey(passphrase, salt);

  const decrypted = await globalThis.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    ciphertext as BufferSource
  );

  const parsed = JSON.parse(new TextDecoder().decode(decrypted)) as Partial<IntegrationsVault>;
  return mergeWithDefaultVault(parsed);
}

export function mergeWithDefaultVault(
  partial: Partial<IntegrationsVault>
): IntegrationsVault {
  return {
    github: { ...DEFAULT_VAULT.github, ...(partial.github ?? {}) },
    ai: { ...DEFAULT_VAULT.ai, ...(partial.ai ?? {}) },
    social: {
      linkedin: {
        ...DEFAULT_VAULT.social.linkedin,
        ...(partial.social?.linkedin ?? {}),
      },
      twitter: {
        ...DEFAULT_VAULT.social.twitter,
        ...(partial.social?.twitter ?? {}),
      },
      bluesky: {
        ...DEFAULT_VAULT.social.bluesky,
        ...(partial.social?.bluesky ?? {}),
      },
      mastodon: {
        ...DEFAULT_VAULT.social.mastodon,
        ...(partial.social?.mastodon ?? {}),
      },
      buttondown: {
        ...DEFAULT_VAULT.social.buttondown,
        ...(partial.social?.buttondown ?? {}),
      },
    },
  };
}

function getOrCreateDeviceSeed(): string {
  if (typeof window === "undefined") return "server-ephemeral";
  let seed = window.localStorage.getItem(DEVICE_KEY_STORAGE_KEY);
  if (!seed) {
    const randomBytes = window.crypto.getRandomValues(new Uint8Array(24));
    seed = toBase64(randomBytes);
    window.localStorage.setItem(DEVICE_KEY_STORAGE_KEY, seed);
  }
  return seed;
}

export async function saveVaultToLocalStorage(
  vault: IntegrationsVault
): Promise<void> {
  if (typeof window === "undefined") return;
  const seed = getOrCreateDeviceSeed();
  const envelope = await encryptVaultData(vault, seed);
  window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
}

export async function loadVaultFromLocalStorage(): Promise<IntegrationsVault> {
  if (typeof window === "undefined") return DEFAULT_VAULT;
  const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
  if (!raw) return DEFAULT_VAULT;

  try {
    const envelope = JSON.parse(raw) as EncryptedVaultEnvelope;
    const seed = getOrCreateDeviceSeed();
    return await decryptVaultData(envelope, seed);
  } catch {
    return DEFAULT_VAULT;
  }
}

export function clearVaultFromLocalStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(VAULT_STORAGE_KEY);
}

export function extractSyncableGitHubSecrets(
  vault: IntegrationsVault
): Record<string, string> {
  const map: Record<string, string> = {};
  const put = (name: string, val: string) => {
    const trimmed = val.trim();
    if (trimmed) map[name] = trimmed;
  };

  put("LINKEDIN_CLIENT_ID", vault.social.linkedin.clientId);
  put("LINKEDIN_ACCESS_TOKEN", vault.social.linkedin.accessToken);
  put("LINKEDIN_AUTHOR_URN", vault.social.linkedin.authorUrn);

  put("X_API_KEY", vault.social.twitter.apiKey);
  put("X_API_SECRET", vault.social.twitter.apiSecret);
  put("X_ACCESS_TOKEN", vault.social.twitter.accessToken);
  put("X_ACCESS_SECRET", vault.social.twitter.accessSecret);

  put("BLUESKY_HANDLE", vault.social.bluesky.handle);
  put("BLUESKY_APP_PASSWORD", vault.social.bluesky.appPassword);

  put("MASTODON_INSTANCE_URL", vault.social.mastodon.instanceUrl);
  put("MASTODON_ACCESS_TOKEN", vault.social.mastodon.accessToken);

  put("BUTTONDOWN_API_KEY", vault.social.buttondown.apiKey);

  return map;
}
