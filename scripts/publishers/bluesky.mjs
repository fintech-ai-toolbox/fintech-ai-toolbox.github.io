/**
 * Bluesky (AT Protocol) publisher for GitPress Studio.
 * Reads BLUESKY_HANDLE and BLUESKY_APP_PASSWORD from environment variables.
 */

export async function publishToBluesky({ body, dryRun = false, fetchImpl = fetch }) {
  const segments = body
    .split(/\n\s*---\s*\n/g)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    throw new Error("Cannot publish empty Bluesky post");
  }

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      channel: "bluesky",
      postCount: segments.length,
      externalUrl: "",
    };
  }

  const identifier = process.env.BLUESKY_HANDLE?.trim();
  const password = process.env.BLUESKY_APP_PASSWORD?.trim();
  if (!identifier || !password) {
    throw new Error("Missing BLUESKY_HANDLE or BLUESKY_APP_PASSWORD");
  }

  const sessionRes = await fetchImpl(
    "https://bsky.social/xrpc/com.atproto.server.createSession",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    }
  );
  if (!sessionRes.ok) {
    throw new Error(`Bluesky auth failed (${sessionRes.status}): ${await sessionRes.text()}`);
  }
  const session = await sessionRes.json();

  let rootRef = null;
  let parentRef = null;

  for (const text of segments) {
    const record = {
      $type: "app.bsky.feed.post",
      text: text.slice(0, 300),
      createdAt: new Date().toISOString(),
      ...(rootRef && parentRef
        ? { reply: { root: rootRef, parent: parentRef } }
        : {}),
    };

    const postRes = await fetchImpl(
      "https://bsky.social/xrpc/com.atproto.repo.createRecord",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessJwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repo: session.did,
          collection: "app.bsky.feed.post",
          record,
        }),
      }
    );
    if (!postRes.ok) {
      throw new Error(`Bluesky post failed (${postRes.status}): ${await postRes.text()}`);
    }
    const created = await postRes.json();
    const ref = { uri: created.uri, cid: created.cid };
    if (!rootRef) rootRef = ref;
    parentRef = ref;
  }

  const rkey = rootRef?.uri?.split("/").pop() ?? "";
  return {
    ok: true,
    channel: "bluesky",
    postCount: segments.length,
    externalUrl: rkey ? `https://bsky.app/profile/${identifier}/post/${rkey}` : "",
  };
}
