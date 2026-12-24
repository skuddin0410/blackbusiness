export default {
  layout: "post.njk",
  eleventyComputed: {
    permalink: (d) => d.permalink || `/${d.page.fileSlug}/`,
    seoTitle: (d) => d.seoTitle || `${d.title} – Black Business Magazine`,
  },
};
