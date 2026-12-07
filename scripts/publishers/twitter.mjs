import crypto from "node:crypto";

/**
 * X (Twitter) thread publisher for GitPress Studio.
 * Splits Markdown body on `---` delimiters and chains replies using X API v2 + OAuth 1.0a.
 */

export function splitThreadSegments(body) {
  return body
    .split(/\n\s*---\s*\n/g)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function percentEncode(str) {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function buildOAuth1Header({
  method,
  url,
  consumerKey,
  consumerSecret,
  accessToken,
  accessSecret,
  nonce = crypto.randomBytes(16).toString("hex"),
  timestamp = Math.floor(Date.now() / 1000).toString(),
}) {
  const oauthParams = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: nonce,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: timestamp,
    oauth_token: accessToken,
    oauth_version: "1.0",
  };

  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(oauthParams[k])}`)
    .join("&");

  const baseString = [
    method.toUpperCase(),
    percentEncode(url),
    percentEncode(paramString),
  ].join("&");

  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(accessSecret)}`;
  const signature = crypto
    .createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");

  const allParams = { ...oauthParams, oauth_signature: signature };
  const headerValue = Object.keys(allParams)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(allParams[k])}"`)
    .join(", ");

  return `OAuth ${headerValue}`;
}

export async function publishToTwitter({ body, dryRun = false, fetchImpl = fetch }) {
  const tweets = splitThreadSegments(body);
  if (tweets.length === 0) {
    throw new Error("Cannot publish empty X thread");
  }

  for (let i = 0; i < tweets.length; i += 1) {
    if (tweets[i].length > 280) {
      throw new Error(
        `Tweet #${i + 1} exceeds 280 characters (${tweets[i].length} chars)`
      );
    }
  }

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      channel: "x-twitter",
      tweetCount: tweets.length,
      externalUrl: "",
    };
  }

  const consumerKey = process.env.X_API_KEY?.trim();
  const consumerSecret = process.env.X_API_SECRET?.trim();
  const accessToken = process.env.X_ACCESS_TOKEN?.trim();
  const accessSecret = process.env.X_ACCESS_SECRET?.trim();

  if (!consumerKey || !consumerSecret || !accessToken || !accessSecret) {
    throw new Error(
      "Missing X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, or X_ACCESS_SECRET"
    );
  }

  const endpoint = "https://api.x.com/2/tweets";
  let lastTweetId = null;
  let firstTweetId = null;

  for (const text of tweets) {
    const authHeader = buildOAuth1Header({
      method: "POST",
      url: endpoint,
      consumerKey,
      consumerSecret,
      accessToken,
      accessSecret,
    });

    const payload = lastTweetId
      ? { text, reply: { in_reply_to_tweet_id: lastTweetId } }
      : { text };

    const res = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`X API v2 failed (${res.status}): ${await res.text()}`);
    }

    const data = await res.json();
    const id = data?.data?.id;
    if (!id) throw new Error("X API response did not include tweet id");
    if (!firstTweetId) firstTweetId = id;
    lastTweetId = id;
  }

  return {
    ok: true,
    channel: "x-twitter",
    tweetCount: tweets.length,
    externalUrl: firstTweetId ? `https://x.com/i/web/status/${firstTweetId}` : "",
  };
}
