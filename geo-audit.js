exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: "API key not configured" }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return {
      statusCode: 400,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: "Invalid request body" }),
    };
  }

  const { url } = body;
  if (!url) {
    return {
      statusCode: 400,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: "URL is required" }),
    };
  }

  const prompt = `You are a Generative Engine Optimization (GEO) expert. Analyze this website for AI search readiness: ${url}

Using the URL, domain, and reasonable inferences about the site's industry and content, produce a full GEO audit. Respond ONLY with valid JSON — no preamble, no markdown fences, no backticks.

{
  "overall": <integer 0-100>,
  "verdict": "<Excellent|Strong|Developing|Needs Work>",
  "summary": "<2-sentence plain-language summary of AI search readiness>",
  "metrics": [
    {"name":"Citation Readiness","score":<0-100>,"note":"<1 sentence insight>"},
    {"name":"Answer Alignment","score":<0-100>,"note":"<1 sentence insight>"},
    {"name":"Knowledge Graph","score":<0-100>,"note":"<1 sentence insight>"},
    {"name":"Content Authority","score":<0-100>,"note":"<1 sentence insight>"},
    {"name":"Technical Optimization","score":<0-100>,"note":"<1 sentence insight>"},
    {"name":"Competitive Positioning","score":<0-100>,"note":"<1 sentence insight>"}
  ],
  "recommendations": [
    {"priority":"high","title":"<short action title>","detail":"<specific advice>"},
    {"priority":"high","title":"<short action title>","detail":"<specific advice>"},
    {"priority":"med","title":"<short action title>","detail":"<specific advice>"},
    {"priority":"med","title":"<short action title>","detail":"<specific advice>"},
    {"priority":"low","title":"<short action title>","detail":"<specific advice>"}
  ],
  "visibility_improvements": [
    {"type":"quick","title":"<improvement title>","detail":"<actionable step — quick win under 1 week>"},
    {"type":"quick","title":"<improvement title>","detail":"<actionable step — quick win under 1 week>"},
    {"type":"ongoing","title":"<improvement title>","detail":"<ongoing content or authority strategy>"},
    {"type":"ongoing","title":"<improvement title>","detail":"<ongoing content or authority strategy>"},
    {"type":"strategic","title":"<improvement title>","detail":"<longer-term structural improvement>"},
    {"type":"strategic","title":"<improvement title>","detail":"<longer-term structural improvement>"}
  ]
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify({ error: data.error?.message || "API error" }),
      };
    }

    const raw = (data.content || []).map((b) => b.text || "").join("");
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Could not parse AI response");

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: match[0],
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ error: err.message }),
    };
  }
};
