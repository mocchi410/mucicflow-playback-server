const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { ...JSON_HEADERS, ...extra },
  });
}

function getAllowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "*")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = getAllowedOrigins(env);
  const allowOrigin =
    allowed.includes("*") ? "*" :
    allowed.includes(origin) ? origin : "null";

  return {
    "access-control-allow-origin": allowOrigin,
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    "vary": "Origin",
  };
}

function validVideoId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{11}$/.test(value);
}

function withCors(response, request, env) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders(request, env))) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request, env) });
  }

  if (request.method !== "GET") {
    return json({ ok: false, error: "method_not_allowed" }, 405);
  }

  if (path === "/" || path === "/health") {
    return json({
      ok: true,
      service: "MusicFlow Playback Server",
      status: "online",
      version: "0.1.0",
      playback: "official_youtube_embed",
      timestamp: new Date().toISOString(),
    });
  }

  if (path === "/api/config") {
    return json({
      ok: true,
      service: "MusicFlow Playback Server",
      capabilities: {
        health: true,
        officialYouTubeEmbed: true,
        serverSideYouTubeAudioExtraction: false,
        authorizedAudioStreaming: "planned",
        rangeRequests: "planned_for_authorized_sources",
      },
    });
  }

  if (path === "/api/playback") {
    const videoId = url.searchParams.get("videoId");
    if (!validVideoId(videoId)) {
      return json({
        ok: false,
        error: "invalid_video_id",
        message: "videoId must be an 11-character YouTube video ID.",
      }, 400);
    }

    // YouTube playback is provided through the official embedded player.
    // This endpoint does not extract, download, cache, or relay YouTube media.
    const embedUrl =
      "https://www.youtube-nocookie.com/embed/" +
      encodeURIComponent(videoId) +
      "?enablejsapi=1&playsinline=1";

    return json({
      ok: true,
      videoId,
      mode: "official_embed",
      embedUrl,
      message: "Play this URL using the official YouTube embedded player.",
    });
  }

  return json({ ok: false, error: "not_found" }, 404);
}

export default {
  async fetch(request, env) {
    try {
      const response = await handle(request, env);
      return withCors(response, request, env);
    } catch (error) {
      return withCors(
        json({ ok: false, error: "internal_error" }, 500),
        request,
        env
      );
    }
  },
};
