(() => {
  "use strict";

  const yearNode = document.getElementById("current-year");
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("primary-navigation");

  if (toggle && menu) {
    const setMenuOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      menu.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 801px)").matches) setMenuOpen(false);
    });
  }

  const finder = document.getElementById("portfolio-finder");
  const searchForm = document.getElementById("portfolio-search-form");
  const searchInput = document.getElementById("portfolio-search");
  const clearButton = document.getElementById("clear-portfolio-search");
  const searchStatus = document.getElementById("portfolio-search-status");
  const resultsList = document.getElementById("portfolio-search-results");

  if (!finder || !searchForm || !searchInput || !clearButton || !searchStatus || !resultsList) return;

  const normalize = (value) => value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  const groups = [
    { selector: "#capabilities .capability-card", category: "Capabilities", key: "capability" },
    { selector: "#skills .skills-card", category: "Skills", key: "skill" },
    { selector: "#coursework .coursework-card", category: "Coursework", key: "coursework" },
    { selector: "#experience .timeline-content", category: "Experience", key: "experience" },
    { selector: "#education .education-card", category: "Education", key: "education" },
    { selector: "#certifications .certification-item", category: "Certificates", key: "certificate" },
  ];

  const searchIndex = [];
  groups.forEach((group) => {
    document.querySelectorAll(group.selector).forEach((card, index) => {
      const titleNode = card.querySelector("h3, strong");
      const title = titleNode ? titleNode.textContent.trim() : group.category;
      const rawText = card.textContent.replace(/\s+/g, " ").trim();
      const detail = rawText.startsWith(title) ? rawText.slice(title.length).trim() : rawText;
      const id = card.id || `finder-${group.key}-${index + 1}`;
      card.id = id;

      searchIndex.push({
        category: group.category,
        title,
        detail: detail || rawText,
        searchable: normalize(rawText),
        href: `#${id}`,
      });
    });
  });

  const renderSearchResults = () => {
    const query = normalize(searchInput.value);
    const terms = query.split(" ").filter(Boolean);
    resultsList.replaceChildren();
    clearButton.hidden = terms.length === 0;

    if (terms.length === 0) {
      searchStatus.textContent = `Search across ${searchIndex.length} items in my portfolio.`;
      return;
    }

    const matches = searchIndex.filter((entry) =>
      terms.every((term) => entry.searchable.includes(term))
    );
    const visibleMatches = matches.slice(0, 8);

    if (matches.length === 0) {
      searchStatus.textContent = "No matches found. Try another keyword, such as “teaching” or “database”.";
      return;
    }

    searchStatus.textContent = matches.length > visibleMatches.length
      ? `Found ${matches.length} matches. Showing the first ${visibleMatches.length}.`
      : `Found ${matches.length} ${matches.length === 1 ? "match" : "matches"}.`;

    const fragment = document.createDocumentFragment();
    visibleMatches.forEach((entry) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      const category = document.createElement("span");
      const title = document.createElement("strong");
      const summary = document.createElement("span");

      link.className = "finder-result";
      link.href = entry.href;
      category.className = "finder-result-category";
      category.textContent = entry.category;
      title.textContent = entry.title;
      summary.className = "finder-result-summary";
      summary.textContent = entry.detail.length > 150
        ? `${entry.detail.slice(0, 147).trimEnd()}…`
        : entry.detail;

      link.append(category, title, summary);
      item.append(link);
      fragment.append(item);
    });
    resultsList.append(fragment);
  };

  searchForm.addEventListener("submit", (event) => event.preventDefault());
  searchInput.addEventListener("input", renderSearchResults);
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    renderSearchResults();
    searchInput.focus();
  });

  finder.hidden = false;
  renderSearchResults();
})();
