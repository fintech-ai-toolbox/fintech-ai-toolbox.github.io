import { describe, expect, it, vi } from "vitest";
import sodium from "libsodium-wrappers";
import type { Octokit } from "@octokit/rest";
import {
  encryptSecretForGitHub,
  listAllContent,
  parseRepoSlug,
  saveContentFile,
  syncGitHubSecret,
} from "@/lib/github";
import {
  DEFAULT_VAULT,
  decryptVaultData,
  encryptVaultData,
  extractSyncableGitHubSecrets,
} from "@/lib/vault-crypto";

describe("github engine & encrypted vault", () => {
  it("parses repository slugs and full GitHub URLs", () => {
    expect(parseRepoSlug("jonatasemidio/gitpress-studio")).toEqual({
      owner: "jonatasemidio",
      repo: "gitpress-studio",
    });
    expect(parseRepoSlug("https://github.com/jonatasemidio/gitpress-studio.git")).toEqual({
      owner: "jonatasemidio",
      repo: "gitpress-studio",
    });
    expect(() => parseRepoSlug("invalid-slug")).toThrow();
  });

  it("encrypts GitHub Actions secrets with libsodium crypto_box_seal verifiable by recipient keypair", async () => {
    await sodium.ready;
    const keypair = sodium.crypto_box_keypair();
    const pubBase64 = sodium.to_base64(
      keypair.publicKey,
      sodium.base64_variants.ORIGINAL
    );

    const secretPlain = "li_secret_token_987654";
    const encryptedBase64 = await encryptSecretForGitHub(pubBase64, secretPlain);

    const cipherBytes = sodium.from_base64(
      encryptedBase64,
      sodium.base64_variants.ORIGINAL
    );
    const decrypted = sodium.crypto_box_seal_open(
      cipherBytes,
      keypair.publicKey,
      keypair.privateKey
    );
    expect(sodium.to_string(decrypted)).toBe(secretPlain);
  });

  it("syncs encrypted secret to GitHub Actions via Octokit", async () => {
    await sodium.ready;
    const keypair = sodium.crypto_box_keypair();
    const pubBase64 = sodium.to_base64(
      keypair.publicKey,
      sodium.base64_variants.ORIGINAL
    );

    const createOrUpdateRepoSecret = vi.fn().mockResolvedValue({ status: 201 });
    const mockOctokit = {
      actions: {
        getRepoPublicKey: vi.fn().mockResolvedValue({
          data: { key_id: "key-42", key: pubBase64 },
        }),
        createOrUpdateRepoSecret,
      },
    } as unknown as Octokit;

    const result = await syncGitHubSecret(
      { repo: "jonatasemidio/gitpress-studio", branch: "main", token: "pat" },
      "linkedin_access_token",
      "super-secret-token",
      mockOctokit
    );

    expect(result).toEqual({
      secretName: "LINKEDIN_ACCESS_TOKEN",
      keyId: "key-42",
    });
    expect(createOrUpdateRepoSecret).toHaveBeenCalledTimes(1);
    const callArg = createOrUpdateRepoSecret.mock.calls[0][0];
    expect(callArg.secret_name).toBe("LINKEDIN_ACCESS_TOKEN");
    expect(callArg.key_id).toBe("key-42");
    expect(callArg.encrypted_value).not.toContain("super-secret-token");
  });

  it("lists and saves content files via Octokit Contents API", async () => {
    const sampleMd = `---\ntitle: "Cloud Post"\nslug: "cloud-post"\nformat: "blog"\nstatus: "review"\npublish_date: "2026-12-15T12:00:00Z"\nsource_project: "GitPress"\ntags:\n  - git\n---\n\nHello from GitHub!\n`;
    const sampleBase64 = Buffer.from(sampleMd, "utf8").toString("base64");

    const getContent = vi.fn().mockImplementation(({ path }: { path: string }) => {
      if (path === "content/blog") {
        return Promise.resolve({
          data: [{ type: "file", name: "cloud-post.md", path: "content/blog/cloud-post.md" }],
        });
      }
      if (path === "content/blog/cloud-post.md") {
        return Promise.resolve({
          data: { type: "file", sha: "abc123", content: sampleBase64 },
        });
      }
      const err = Object.assign(new Error("Not Found"), { status: 404 });
      return Promise.reject(err);
    });

    const createOrUpdateFileContents = vi.fn().mockResolvedValue({
      data: { content: { sha: "def456" } },
    });

    const mockOctokit = {
      repos: { getContent, createOrUpdateFileContents },
    } as unknown as Octokit;

    const items = await listAllContent(
      { repo: "jonatasemidio/gitpress-studio", branch: "main", token: "pat" },
      mockOctokit
    );
    expect(items).toHaveLength(1);
    expect(items[0].frontmatter.title).toBe("Cloud Post");
    expect(items[0].sha).toBe("abc123");

    const saved = await saveContentFile(
      { repo: "jonatasemidio/gitpress-studio", branch: "main", token: "pat" },
      "content/blog/cloud-post.md",
      { ...items[0].frontmatter, status: "approved" },
      items[0].body,
      { sha: "abc123", octokitClient: mockOctokit }
    );
    expect(saved.sha).toBe("def456");
    expect(saved.frontmatter.status).toBe("approved");
    expect(createOrUpdateFileContents).toHaveBeenCalledTimes(1);
  });

  it("encrypts and decrypts IntegrationsVault with AES-GCM and extracts syncable secrets", async () => {
    const populated = {
      ...DEFAULT_VAULT,
      github: { repo: "jonatasemidio/gitpress-studio", branch: "main", token: "ghp_demo" },
      social: {
        ...DEFAULT_VAULT.social,
        linkedin: {
          clientId: "cid-1",
          accessToken: "tok-li",
          authorUrn: "urn:li:person:123",
        },
        buttondown: { apiKey: "bd-key-9" },
      },
    };

    const envelope = await encryptVaultData(populated, "strong-local-device-seed");
    expect(envelope.alg).toBe("AES-GCM");
    expect(envelope.ciphertext).not.toContain("tok-li");

    const restored = await decryptVaultData(envelope, "strong-local-device-seed");
    expect(restored.social.linkedin.accessToken).toBe("tok-li");
    expect(restored.social.buttondown.apiKey).toBe("bd-key-9");

    const syncable = extractSyncableGitHubSecrets(restored);
    expect(syncable.LINKEDIN_ACCESS_TOKEN).toBe("tok-li");
    expect(syncable.LINKEDIN_AUTHOR_URN).toBe("urn:li:person:123");
    expect(syncable.BUTTONDOWN_API_KEY).toBe("bd-key-9");
  });
});
