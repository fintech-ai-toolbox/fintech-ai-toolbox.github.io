/**
 * Buttondown newsletter publisher for GitPress Studio.
 * Reads BUTTONDOWN_API_KEY from environment variables.
 */

export async function publishToButtondown({
  title,
  body,
  dryRun = false,
  fetchImpl = fetch,
}) {
  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      channel: "buttondown",
      externalUrl: "",
    };
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Missing BUTTONDOWN_API_KEY in environment");
  }

  const res = await fetchImpl("https://api.buttondown.email/v1/emails", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      subject: title,
      body: body.trim(),
      status: "about_to_send",
    }),
  });

  if (!res.ok) {
    throw new Error(`Buttondown API failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  return {
    ok: true,
    channel: "buttondown",
    externalUrl: data.absolute_url ?? "",
  };
}
