/**
 * LinkedIn publisher for GitPress Studio.
 * Reads LINKEDIN_ACCESS_TOKEN and LINKEDIN_AUTHOR_URN from environment variables.
 */

export function buildLinkedInPayload(authorUrn, body) {
  return {
    author: authorUrn,
    lifecycleState: "PUBLISHED",
    specificContent: {
      "com.linkedin.ugc.ShareContent": {
        shareCommentary: {
          text: body.trim(),
        },
        shareMediaCategory: "NONE",
      },
    },
    visibility: {
      "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
    },
  };
}

export async function publishToLinkedIn({ body, dryRun = false, fetchImpl = fetch }) {
  const token = process.env.LINKEDIN_ACCESS_TOKEN?.trim();
  const authorUrn = process.env.LINKEDIN_AUTHOR_URN?.trim();

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      channel: "linkedin",
      chars: body.trim().length,
      externalUrl: "",
    };
  }

  if (!token || !authorUrn) {
    throw new Error(
      "Missing LINKEDIN_ACCESS_TOKEN or LINKEDIN_AUTHOR_URN in environment"
    );
  }

  const payload = buildLinkedInPayload(authorUrn, body);
  const res = await fetchImpl("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`LinkedIn API failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const postId = data.id ?? res.headers.get("x-restli-id") ?? "";
  return {
    ok: true,
    channel: "linkedin",
    externalUrl: postId ? `https://www.linkedin.com/feed/update/${postId}` : "",
  };
}
