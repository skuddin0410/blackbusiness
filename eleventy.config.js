import { EleventyHtmlBasePlugin } from "@11ty/eleventy";
export default function (cfg) {
  cfg.addPlugin(EleventyHtmlBasePlugin);
  cfg.addGlobalData("preview", !!process.env.PREVIEW);
  cfg.addPassthroughCopy({ "src/images": "images", "src/assets": "assets", "src/admin/config.yml": "admin/config.yml", "src/_redirects": "_redirects" });
  cfg.amendLibrary("md", (md) => { md.disable("code"); md.set({ html: true, linkify: false, typographer: false }); });
  const fmt = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "America/Toronto" });
  cfg.addFilter("nice", (d) => fmt.format(new Date(d)));
  cfg.addFilter("iso", (d) => new Date(d).toISOString());
  cfg.addFilter("readtime", (s) => Math.max(1, Math.round(String(s || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 220)) + " min read");
  cfg.addFilter("initial", (s) => String(s || "?").trim().charAt(0).toUpperCase());
  cfg.addFilter("leadok", (desc, content) => { const t = (x) => String(x || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); const d = t(desc).slice(0, 50); return d.length > 20 && !t(content).includes(d.replace(/…$/, "")); });
  cfg.addFilter("limit", (a, n) => (a || []).slice(0, n));
  cfg.addFilter("skip", (a, n) => (a || []).slice(n));
  const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
  cfg.addFilter("catslug", (name, cats) => { const c = (cats || []).find((x) => x.name.trim() === String(name).trim()); return c ? c.slug : slugify(name); });
  cfg.addFilter("tagslug", (name, tags) => { const c = (tags || []).find((x) => x.name === name); return c ? c.slug : slugify(name); });
  cfg.addFilter("authslug", (name, a) => { const c = (a || []).find((x) => x.name === name); return c ? c.slug : slugify(name); });
  cfg.addFilter("incat", (posts, name) => posts.filter((p) => (p.data.categories || []).map((s) => s.trim()).includes(name.trim())));
  cfg.addFilter("absurl", (u, base) => (u && u.startsWith("/") ? base + u : u));
  cfg.addFilter("xmlesc", (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  cfg.addCollection("posts", (api) => api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date));
  const chunk = (arr, n) => { const out = []; for (let i = 0; i < Math.max(arr.length, 1); i += n) out.push(arr.slice(i, i + n)); return out; };
  const groupPages = (api, key, list, base) => {
    const posts = api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date);
    const out = [];
    for (const g of list) {
      const items = posts.filter((p) => key(p).includes(g.name.trim()));
      const pages = chunk(items, 12);
      pages.forEach((items, i) => out.push({ name: g.name.trim(), slug: g.slug, description: g.description || "", items, n: i + 1, total: pages.length, base: `/${base}/${g.slug}/` }));
    }
    return out;
  };
  const load = (f) => JSON.parse(require_fs().readFileSync(`src/_data/${f}.json`, "utf8"));
  cfg.addCollection("catPages", (api) => groupPages(api, (p) => (p.data.categories || []).map((s) => s.trim()), load("categories_data"), "category"));
  cfg.addCollection("tagPages", (api) => groupPages(api, (p) => p.data.postTags || [], load("tags_data"), "tag"));
  cfg.addCollection("authorPages", (api) => groupPages(api, (p) => [p.data.author], load("authors"), "author"));
  cfg.addCollection("archivePages", (api) => {
    const posts = api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date);
    return chunk(posts, 12).map((items, i, all) => ({ items, n: i + 1, total: all.length, base: "/" }));
  });
  return { pathPrefix: process.env.PATH_PREFIX || "/", dir: { input: "src", output: "_site" }, markdownTemplateEngine: false, htmlTemplateEngine: "njk" };
}
import fs from "node:fs";
function require_fs() { return fs; }
