const API_BASE = "https://401658.xyz";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  try {
    if (path === "/" || path === "") {
      return res.status(200).json({ status: "ok", provider: "Tidal FLAC" });
    }

    if (path.endsWith("/search")) {
      const q = url.searchParams.get("q") || url.searchParams.get("query") || "";
      if (!q) return res.status(400).json({ error: "Falta busqueda" });

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`${API_BASE}/search/?s=${encodeURIComponent(q)}`, {
        signal: controller.signal
      });
      clearTimeout(timeout);

      const data = await response.json();
      const items = (data?.data?.items || data?.items || []).slice(0, 10).map((t) => ({
        id: String(t.id),
        title: t.title,
        artist: t.artist?.name || t.artists?.[0]?.name || "Unknown",
        album: t.album?.title || "",
        duration: t.duration || 0,
        quality: "FLAC"
      }));

      return res.status(200).json(items);
    }

    if (path.endsWith("/stream")) {
      const id = url.searchParams.get("id");
      if (!id) return res.status(400).json({ error: "Falta ID" });

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(`${API_BASE}/track/?id=${id}&quality=LOSSLESS`, {
        signal: controller.signal
      });
      clearTimeout(timeout);

      const data = await response.json();
      const streamUrl = data?.data?.OriginalTrackUrl || data?.OriginalTrackUrl || data?.[0]?.OriginalTrackUrl;

      if (!streamUrl) return res.status(404).json({ error: "No disponible" });
      return res.status(200).json({ url: streamUrl, format: "flac" });
    }

    return res.status(404).json({ error: "Ruta no encontrada" });
  } catch (err) {
    return res.status(504).json({ error: "Timeout del proveedor" });
  }
        }
        
