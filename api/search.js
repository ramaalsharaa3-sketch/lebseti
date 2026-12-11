module.exports = async (req, res) => {
  const q = String(req.query.q || "").trim();
  const type = req.query.type === "images" ? "images" : "web";
  const key = process.env.BRAVE_API_KEY;

  if (!q) {
    return res.status(400).json({ error: "اكتبي وصف البحث أولاً." });
  }

  if (!key) {
    return res.status(500).json({ error: "مفتاح البحث غير مضاف بعد." });
  }

  try {
    const endpoint = type === "images"
      ? "https://api.search.brave.com/res/v1/images/search"
      : "https://api.search.brave.com/res/v1/web/search";

    const url = new URL(endpoint);
    url.searchParams.set("q", q);
    url.searchParams.set("count", "12");

    const response = await fetch(url, {
      headers: { "X-Subscription-Token": key }
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "تعذّر إتمام البحث حالياً."
      });
    }

    const items = type === "images"
      ? (data.results || []).map(item => ({
          title: item.title || "صورة",
          url: item.url,
          image: item.thumbnail?.src || "",
          description: item.source || "",
          source: item.source || "صور من الإنترنت"
        }))
      : (data.web?.results || []).map(item => ({
          title: item.title,
          url: item.url,
          description: item.description || "",
          source: new URL(item.url).hostname
        }));

    return res.status(200).json({ query: q, results: items });
  } catch (error) {
    return res.status(500).json({ error: "حدث خطأ أثناء البحث." });
  }
};
