document.querySelectorAll(".browse-toggle").forEach((toggle) => {
  const search = toggle.querySelector(".browse-panel__search");
  const categories = Array.from(toggle.querySelectorAll(".browse-panel > details"));
  const contentItems = Array.from(document.querySelectorAll("main article, main details"));
  const emptyMessage = toggle.querySelector(".browse-panel__empty");
  const aliases = {
    ai: "artificial intelligence automation",
    "future tech": "innovative technologies innovation",
    global: "global news",
    security: "cybersecurity",
  };

  if (!search || !emptyMessage) return;

  emptyMessage.textContent = "No matching topics or page content.";

  function filterCategories() {
    const query = search.value.trim().toLowerCase();
    let visibleCount = 0;

    categories.forEach((category) => {
      const label = category.querySelector("summary").textContent.trim().toLowerCase();
      const searchableText = `${category.textContent} ${aliases[label] || ""}`.toLowerCase();
      const matches = !query || searchableText.includes(query);
      category.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    contentItems.forEach((item) => {
      const matches = !query || item.textContent.toLowerCase().includes(query);
      item.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    emptyMessage.hidden = visibleCount > 0;
  }

  search.addEventListener("input", filterCategories);
  toggle.addEventListener("toggle", () => {
    if (toggle.open) return;
    search.value = "";
    filterCategories();
  });
});
