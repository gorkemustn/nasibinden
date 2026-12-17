const SUGGESTION_LIMIT = 6;
const RECENT_SEARCH_LIMIT = 5;
const SUGGESTION_DELAY = 150;

let suggestionTimer;
let hideTimer;
let activeSuggestion = -1;
let currentSuggestions = [];
let recentSearches = readStorage("recentSearches", []);

const KIND_LABELS = { estate: "Emlak", vehicle: "Vasıta" };

const normalizeSearch = (text) => text.toLocaleLowerCase("tr-TR").trim();

function highlightMatch(text, query) {
  const index = text.toLocaleLowerCase("tr-TR").indexOf(query);
  if (!query || index === -1) {
    return escapeHtml(text);
  }
  const before = text.slice(0, index);
  const match = text.slice(index, index + query.length);
  const after = text.slice(index + query.length);
  return `${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}`;
}

function findSuggestions(query) {
  const estateMatches = filterEstates({ text: query });
  const vehicleMatches = filterVehicles({ text: query });
  const summaries = [
    ...estateMatches.map((estate) => getListingSummary("estate", estate)),
    ...vehicleMatches.map((vehicle) => getListingSummary("vehicle", vehicle)),
  ];
  const titleFirst = (summary) => (normalizeSearch(summary.title).includes(query) ? 0 : 1);
  const sorted = [...summaries].sort((a, b) => titleFirst(a) - titleFirst(b));

  return {
    items: sorted.slice(0, SUGGESTION_LIMIT),
    estateCount: estateMatches.length,
    vehicleCount: vehicleMatches.length,
  };
}

const suggestionItemTemplate = ({ kind, no, title, price, oldPrice, place, cover }, index, query) => `
  <li class="suggestion-item" role="option" data-index="${index}"
    onmousedown="event.preventDefault()" onclick="chooseSuggestion(${index})" onmouseenter="highlightSuggestion(${index})">
    ${photoTemplate(cover, "mini")}
    <span class="suggestion-text">
      <span class="suggestion-title">${highlightMatch(title, query)}</span>
      <span class="muted small">${escapeHtml(place)}</span>
    </span>
    <span class="suggestion-side">
      <span class="kind-tag ${kind}">${KIND_LABELS[kind]}</span>
      <span class="col-price">${priceWithDrop(price, oldPrice)}</span>
    </span>
  </li>`;

const allResultsButton = (kind, count) =>
  count > 0
    ? `<button type="button" onmousedown="event.preventDefault()" onclick="searchInCategory('${kind}')">
        ${KIND_LABELS[kind]}'da tüm sonuçlar (${count}) ›
      </button>`
    : "";

function renderRecentSearches(box) {
  if (recentSearches.length === 0) {
    hideSuggestions();
    return;
  }
  currentSuggestions = [];
  box.innerHTML = `
    <div class="suggestion-header">
      <span>Son aramalarınız</span>
      <button type="button" class="text-button" onmousedown="event.preventDefault()" onclick="clearRecentSearches()">Temizle</button>
    </div>
    <div class="recent-search-chips">
      ${recentSearches.map((text, index) => `
        <button type="button" class="recent-chip" onmousedown="event.preventDefault()" onclick="useRecentSearch(${index})">🕘 ${escapeHtml(text)}</button>`).join("")}
    </div>`;
  box.classList.remove("hidden");
}

function renderSuggestions() {
  const box = document.getElementById("searchSuggestions");
  const query = normalizeSearch(document.getElementById("searchInput").value);
  activeSuggestion = -1;

  if (query === "") {
    renderRecentSearches(box);
    return;
  }

  const { items, estateCount, vehicleCount } = findSuggestions(query);
  currentSuggestions = items;

  if (items.length === 0) {
    box.innerHTML = `<p class="suggestion-empty">"${escapeHtml(query)}" için ilan bulunamadı.</p>`;
  } else {
    box.innerHTML = `
      <div class="suggestion-header">
        <span><strong>${estateCount + vehicleCount}</strong> ilan bulundu · Emlak ${estateCount} · Vasıta ${vehicleCount}</span>
      </div>
      <ul class="suggestion-list" role="listbox">${items.map((item, index) => suggestionItemTemplate(item, index, query)).join("")}</ul>
      <div class="suggestion-footer">
        ${allResultsButton("estate", estateCount)}
        ${allResultsButton("vehicle", vehicleCount)}
      </div>`;
  }
  box.classList.remove("hidden");
}

function onSearchInput() {
  clearTimeout(hideTimer);
  clearTimeout(suggestionTimer);
  suggestionTimer = setTimeout(renderSuggestions, SUGGESTION_DELAY);
}

function scheduleHideSuggestions() {
  hideTimer = setTimeout(hideSuggestions, 150);
}

function hideSuggestions() {
  clearTimeout(suggestionTimer);
  activeSuggestion = -1;
  document.getElementById("searchSuggestions").classList.add("hidden");
}

function highlightSuggestion(index) {
  activeSuggestion = index;
  document.querySelectorAll("#searchSuggestions .suggestion-item").forEach((item, itemIndex) => {
    item.classList.toggle("active", itemIndex === index);
  });
}

function rememberSearch(text) {
  const trimmed = text.trim();
  if (trimmed === "") {
    return;
  }
  const others = recentSearches.filter((item) => normalizeSearch(item) !== normalizeSearch(trimmed));
  recentSearches = [trimmed, ...others].slice(0, RECENT_SEARCH_LIMIT);
  writeStorage("recentSearches", recentSearches);
}

function clearRecentSearches() {
  recentSearches = [];
  writeStorage("recentSearches", recentSearches);
  hideSuggestions();
}

function useRecentSearch(index) {
  document.getElementById("searchInput").value = recentSearches[index];
  renderSuggestions();
}

function chooseSuggestion(index) {
  const suggestion = currentSuggestions[index];
  if (!suggestion) {
    return;
  }
  rememberSearch(document.getElementById("searchInput").value);
  hideSuggestions();
  document.getElementById("searchInput").blur();
  openListing(suggestion.kind, suggestion.no);
}

function searchInCategory(kind) {
  const text = document.getElementById("searchInput").value.trim();
  rememberSearch(text);
  hideSuggestions();
  if (kind === "vehicle") {
    vehicleSearchText = text;
    showVehicleView();
    return;
  }
  searchText = text;
  favoritesOnly = false;
  showListView();
}

function onSearchKeydown(event) {
  const box = document.getElementById("searchSuggestions");
  if (box.classList.contains("hidden")) {
    return;
  }
  const total = currentSuggestions.length;

  if (event.key === "ArrowDown" && total > 0) {
    event.preventDefault();
    highlightSuggestion((activeSuggestion + 1) % total);
  } else if (event.key === "ArrowUp" && total > 0) {
    event.preventDefault();
    highlightSuggestion((activeSuggestion - 1 + total) % total);
  } else if (event.key === "Enter" && activeSuggestion >= 0) {
    event.preventDefault();
    chooseSuggestion(activeSuggestion);
  } else if (event.key === "Escape") {
    hideSuggestions();
  }
}
