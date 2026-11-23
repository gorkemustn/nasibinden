const SHOWCASE_SIZE = 12;

const getAllSummaries = () => [
  ...estates.map((estate) => getListingSummary("estate", estate)),
  ...vehicles.map((vehicle) => getListingSummary("vehicle", vehicle)),
];

function showHomeView() {
  setBreadcrumb();
  showSection("homeView");
  renderHome();
}

function renderHome() {
  renderHomeCategories();
  renderShowcase();
  renderUrgentAndPriceDrops();
  renderRecentlyViewed();
}

const categoryLinkTemplate = (label, count, handler) => `
  <li><button onclick="${handler}">${label} <span class="muted">(${count})</span></button></li>`;

function renderHomeCategories() {
  const estateLinks = CATEGORIES.slice(1).map((category) => {
    const count = estates.filter(({ type }) => type === category).length;
    return categoryLinkTemplate(category, count, `openEstateList('${category}')`);
  });

  const brandCounts = vehicles.reduce((counts, { brand }) => counts.set(brand, (counts.get(brand) || 0) + 1), new Map());
  const topBrands = [...brandCounts].sort(([, a], [, b]) => b - a).slice(0, 6);
  const vehicleLinks = topBrands.map(([brand, count]) => categoryLinkTemplate(brand, count, `openVehicleList('${brand}')`));

  document.getElementById("homeEstateCategories").innerHTML = `
    <li><button class="main-category" onclick="openEstateList()">Kiralık Konut <span class="muted">(${estates.length})</span></button></li>
    ${estateLinks.join("")}`;
  document.getElementById("homeVehicleCategories").innerHTML = `
    <li><button class="main-category" onclick="openVehicleList()">Otomobil <span class="muted">(${vehicles.length})</span></button></li>
    ${vehicleLinks.join("")}`;
}

function renderShowcase() {
  const summaries = getAllSummaries();
  const featured = summaries.filter(({ featured }) => featured);
  const others = summaries
    .filter(({ featured }) => !featured)
    .sort((a, b) => b.listedAt.localeCompare(a.listedAt));

  document.getElementById("homeShowcase").innerHTML = [...featured, ...others]
    .slice(0, SHOWCASE_SIZE)
    .map(({ kind, no, title, cover, urgent }) => `
      <button class="showcase-item" onclick="openListing('${kind}', ${no})">
        ${photoTemplate(cover, "card")}
        ${urgent ? `<span class="showcase-flag">ACİL</span>` : ""}
        <span class="showcase-title">${escapeHtml(title)}</span>
      </button>`)
    .join("");
}

const compactRowTemplate = ({ kind, no, title, price, oldPrice, cover }) => `
  <li class="compact-row" onclick="openListing('${kind}', ${no})">
    ${photoTemplate(cover, "mini")}
    <span class="compact-title">${escapeHtml(title)}</span>
    <span class="col-price">
      ${priceWithDrop(price, oldPrice)}
      ${oldPrice ? `<span class="drop-percent">%${dropPercent(price, oldPrice)} indirim</span>` : ""}
    </span>
  </li>`;

function renderUrgentAndPriceDrops() {
  const summaries = getAllSummaries();
  const urgent = summaries.filter(({ urgent }) => urgent);
  const priceDrops = summaries
    .filter(({ oldPrice }) => oldPrice)
    .sort((a, b) => dropPercent(b.price, b.oldPrice) - dropPercent(a.price, a.oldPrice));

  document.getElementById("homeUrgent").innerHTML = urgent.map(compactRowTemplate).join("");
  document.getElementById("homePriceDrops").innerHTML = priceDrops.map(compactRowTemplate).join("");
}

function renderRecentlyViewed() {
  const items = recentlyViewed
    .map(({ kind, no }) => {
      const item = kind === "estate" ? findEstate(no) : findVehicle(no);
      return item ? getListingSummary(kind, item) : null;
    })
    .filter(Boolean);

  document.getElementById("clearRecentButton").classList.toggle("hidden", items.length === 0);
  document.getElementById("homeRecent").innerHTML = items.length === 0
    ? `<p class="muted">Henüz bir ilan incelemediniz. Gezdiğiniz ilanlar burada listelenir ve sayfa yenilense bile kaybolmaz.</p>`
    : `<div class="small-card-grid recent-grid">${items.map(smallCardTemplate).join("")}</div>`;
}

function onClearRecentlyViewed() {
  clearRecentlyViewed();
  renderRecentlyViewed();
  showToast("Son gezdiğiniz ilanlar temizlendi.");
}

async function startApp() {
  const loadingBox = document.getElementById("homeLoadingBox");
  const errorBox = document.getElementById("homeErrorBox");

  try {
    const [estateList, vehicleList] = await Promise.all([fetchEstates(), fetchVehicles()]);
    estates = estateList;
    vehicles = vehicleList;
    vehiclesLoaded = true;

    console.table(estates.map(({ no, title, monthlyRent }) => ({ no, title, monthlyRent })));
    listAvailableEstates();
    writeOutput(`--- ${vehicles.length} VASITA İLANI YÜKLENDİ ---`);

    renderDistrictOptions();
    renderRoomOptions();
    renderModalOptions();
    renderVehicleFilterOptions();
    updateFavoriteCount();
    applyFilters();
    applyVehicleFilters();

    if (!openFromHash()) {
      showHomeView();
    }
  } catch (error) {
    console.error(error);
    errorBox.textContent = `${error.name}: ${error.message}`;
    errorBox.classList.remove("hidden");
  } finally {
    loadingBox.classList.add("hidden");
    document.getElementById("loadingBox").classList.add("hidden");
  }
}

setBreadcrumb();
startApp();
