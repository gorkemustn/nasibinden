const FUEL_OPTIONS = ["Benzin", "Dizel", "LPG & Benzin", "Hibrit", "Elektrik"];
const GEAR_OPTIONS = ["Manuel", "Otomatik"];

let selectedBrand = "Tümü";
let vehicleSearchText = "";
let vehiclesLoaded = false;
let vehiclePage = 1;
let lastVehicleResults = [];

async function loadVehicles() {
  const loadingBox = document.getElementById("vehicleLoadingBox");
  const errorBox = document.getElementById("vehicleErrorBox");
  loadingBox.classList.remove("hidden");

  try {
    vehicles = await fetchVehicles();
    vehiclesLoaded = true;
    writeOutput(`--- ${vehicles.length} VASITA İLANI YÜKLENDİ ---`);
    renderVehicleFilterOptions();
  } catch (error) {
    console.error(error);
    errorBox.textContent = `${error.name}: ${error.message}`;
    errorBox.classList.remove("hidden");
  } finally {
    loadingBox.classList.add("hidden");
  }
}

async function showVehicleView() {
  setBreadcrumb("Vasıta", "Otomobil");
  showSection("vehicleView");
  if (!vehiclesLoaded) {
    await loadVehicles();
  }
  applyVehicleFilters();
}

const checkboxTemplate = (value) => `
  <label class="checkbox-line"><input type="checkbox" value="${value}"> ${value}</label>`;

function renderVehicleFilterOptions() {
  document.getElementById("fuelFilter").innerHTML = FUEL_OPTIONS.map(checkboxTemplate).join("");
  document.getElementById("gearFilter").innerHTML = GEAR_OPTIONS.map(checkboxTemplate).join("");
}

function renderBrandList() {
  const brands = [...new Set(vehicles.map(({ brand }) => brand))].sort((a, b) => a.localeCompare(b, "tr"));

  document.getElementById("brandList").innerHTML = ["Tümü", ...brands].map((brand) => {
    const count = brand === "Tümü" ? vehicles.length : vehicles.filter((vehicle) => vehicle.brand === brand).length;
    return `
      <li>
        <button class="${brand === selectedBrand ? "active" : ""}" onclick="selectBrand('${brand}')">
          ${brand} <span class="muted">(${count})</span>
        </button>
      </li>`;
  }).join("");
}

const getCheckedValues = (containerId) =>
  [...document.querySelectorAll(`#${containerId} input:checked`)].map(({ value }) => value);

function getVehicleCriteria() {
  const readNumber = (id, fallback) => Number(document.getElementById(id).value) || fallback;
  let minPrice = readNumber("vehicleMinPrice", 0);
  let maxPrice = readNumber("vehicleMaxPrice", Infinity);
  let minYear = readNumber("minYear", 0);
  let maxYear = readNumber("maxYear", Infinity);

  if (minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  if (minYear > maxYear) {
    [minYear, maxYear] = [maxYear, minYear];
  }

  return {
    text: vehicleSearchText,
    brand: selectedBrand,
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    fuels: getCheckedValues("fuelFilter"),
    gears: getCheckedValues("gearFilter"),
  };
}

function applyVehicleFilters(resetPage = true) {
  if (!vehiclesLoaded) {
    return;
  }
  if (resetPage) {
    vehiclePage = 1;
  }
  const sortKey = document.getElementById("vehicleSortSelect").value;
  const results = sortVehicles(filterVehicles(getVehicleCriteria()), sortKey);
  lastVehicleResults = results;
  renderBrandList();
  renderVehicleSummary(results);
  renderVehicleTable(results);
}

function renderVehicleSummary(results) {
  document.getElementById("vehicleResultTitle").textContent =
    selectedBrand === "Tümü" ? "Satılık Otomobil İlanları" : `Satılık ${selectedBrand} İlanları`;

  const summary = document.getElementById("vehicleResultSummary");
  if (results.length === 0) {
    summary.textContent = "Aramanıza uygun ilan bulunamadı.";
    return;
  }
  const prices = results.map(({ price }) => price);
  const searchInfo = vehicleSearchText ? ` · "${escapeHtml(vehicleSearchText)}" araması` : "";
  summary.innerHTML = `<strong>${results.length}</strong> ilan bulundu · Fiyat aralığı: ${formatPrice(Math.min(...prices))} - ${formatPrice(Math.max(...prices))}${searchInfo}`;
}

function goToVehiclePage(page) {
  vehiclePage = page;
  applyVehicleFilters(false);
  document.getElementById("vehicleView").scrollIntoView({ behavior: "smooth" });
}

const countVehicleMatches = (text) => filterVehicles({ text }).length;

function renderVehicleTable(results) {
  const container = document.getElementById("vehicleContainer");

  if (results.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Aradığınız kriterlere uygun ilan bulunamadı.</p>
        <button class="outline-button" onclick="clearVehicleFilters()">Filtreleri Temizle</button>
      </div>`;
    return;
  }

  const pageSize = Number(document.getElementById("vehiclePageSizeSelect").value);
  const { pageItems, currentPage, totalPages } = paginate(results, vehiclePage, pageSize);
  vehiclePage = currentPage;

  const rows = pageItems.map((vehicle) => {
    const { no, title, series, model, year, km, color, price, oldPrice, listedAt, city, district, featured } = vehicle;
    const [cover] = vehicle.getPhotos();
    const [day, month, listedYear] = formatDate(listedAt).split(" ");

    return `
      <tr class="${featured ? "featured-row" : ""}" onclick="openVehicleDetail(${no})">
        <td class="col-compare" onclick="event.stopPropagation()">
          <input type="checkbox" title="Karşılaştır" ${compareSet.has(no) ? "checked" : ""} onchange="toggleCompare(${no}, this)">
        </td>
        <td class="col-photo">${photoTemplate(cover, "thumb")}</td>
        <td>${series}</td>
        <td>${model}</td>
        <td class="col-title">
          <a href="#" onclick="return false;">${escapeHtml(title)}</a>
          <div class="badge-line">${dopingBadges(vehicle)}${quickViewButton("vehicle", no)}</div>
        </td>
        <td>${year}</td>
        <td class="nowrap">${km.toLocaleString("tr-TR")}</td>
        <td>${color}</td>
        <td class="col-price">${priceWithDrop(price, oldPrice)}</td>
        <td class="col-date">${day} ${month}<br>${listedYear}</td>
        <td class="col-location">${city}<br>${district}</td>
      </tr>`;
  }).join("");

  container.innerHTML = `
    <table class="listing-table vehicle-table">
      <thead>
        <tr>
          <th title="Karşılaştır">⇄</th>
          <th></th>
          <th>Seri</th>
          <th>Model</th>
          <th>İlan Başlığı</th>
          <th>Yıl</th>
          <th>KM</th>
          <th>Renk</th>
          <th>Fiyat</th>
          <th>İlan Tarihi</th>
          <th>İl / İlçe</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    ${paginationTemplate(currentPage, totalPages, "goToVehiclePage")}`;
}

function selectBrand(brand) {
  selectedBrand = brand;
  applyVehicleFilters();
}

function clearVehicleFilters() {
  selectedBrand = "Tümü";
  vehicleSearchText = "";
  document.getElementById("searchInput").value = "";
  for (const id of ["vehicleMinPrice", "vehicleMaxPrice", "minYear", "maxYear"]) {
    document.getElementById(id).value = "";
  }
  document.querySelectorAll("#fuelFilter input, #gearFilter input").forEach((input) => {
    input.checked = false;
  });
  applyVehicleFilters();
}

function openVehicleList(brand = "Tümü") {
  clearVehicleFilters();
  selectedBrand = brand;
  showVehicleView();
}

function openVehicleDetail(no) {
  const vehicle = findVehicle(no);
  if (!vehicle) {
    showToast("İlan bulunamadı.", "error");
    return;
  }
  addToRecentlyViewed("vehicle", no);
  increaseViewCount("vehicle", no);
  renderVehicleDetail(vehicle);
  setBreadcrumb("Vasıta", "Otomobil", vehicle.brand, vehicle.series);
  showSection("vehicleDetailView");
}

const photoCreditTemplate = (credit) => {
  if (!credit) {
    return "";
  }
  const { artist, license, page } = credit;
  return `Fotoğraf: ${escapeHtml(artist)} · ${license} · <a href="${page}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
};

function renderVehicleDetail(vehicle) {
  const {
    no, title, brand, series, model, year, km, fuel, gear, bodyType, enginePower, color,
    price, oldPrice, city, district, listedAt, seller, sellerName, heavyDamage, swap, description, tramer,
  } = vehicle;
  const photos = vehicle.getPhotos();
  setGallery(photos);

  const infoRows = [
    ["İlan No", no],
    ["İlan Tarihi", formatDate(listedAt)],
    ["Marka", brand],
    ["Seri", series],
    ["Model", model],
    ["Yıl", year],
    ["Yakıt", fuel],
    ["Vites", gear],
    ["KM", km.toLocaleString("tr-TR")],
    ["Kasa Tipi", bodyType],
    ["Motor Gücü", enginePower],
    ["Renk", color],
    ["Ağır Hasar Kayıtlı", heavyDamage ? "Evet" : "Hayır"],
    ["Tramer Kaydı", tramer > 0 ? formatPrice(tramer) : "Yok"],
    ["Takasa Uygun", swap ? "Evet" : "Hayır"],
    ["Kimden", seller],
  ];

  const descriptionHtml = description
    .split("\n")
    .map((line) => escapeHtml(line.trim()))
    .join("<br>");

  const thumbnails = photos.length > 1
    ? `<div class="thumbnails">
        ${photos.map((photo, index) => `
          <button class="thumb-button ${index === 0 ? "active" : ""}" onclick="showVehiclePhoto(${no}, ${index})">
            ${photoTemplate(photo, "mini")}
          </button>`).join("")}
      </div>`
    : "";

  document.getElementById("vehicleDetailView").innerHTML = `
    <div class="detail-header">
      <h1>${escapeHtml(title)}</h1>
      <div class="detail-actions">
        ${shareReportButtons("vehicle", no)}
        <button class="outline-button" onclick="showVehicleView()">‹ İlanlara Dön</button>
      </div>
    </div>
    ${listingStatsTemplate("vehicle", no)}

    <div class="detail-grid">
      <div class="gallery">
        <div id="vehicleMainPhoto" class="main-photo zoomable" onclick="openLightbox(galleryState.index)">${mainPhotoTemplate(photos, 0)}</div>
        <p id="vehiclePhotoCredit" class="photo-credit">${photoCreditTemplate(photos[0].credit)}</p>
        ${thumbnails}
      </div>

      <div class="detail-info">
        <div class="detail-price">${priceWithDrop(price, oldPrice)}</div>
        <div class="badge-line">${dopingBadges(vehicle)}</div>
        <div class="detail-location">${city} / ${district}</div>
        <table class="info-table">
          ${infoRows.map(([label, value]) => `<tr><th>${label}</th><td>${value}</td></tr>`).join("")}
        </table>
      </div>

      <aside class="seller-card">
        <div class="avatar">${getInitials(sellerName)}</div>
        <div class="seller-name">${escapeHtml(sellerName)}</div>
        <div class="muted">${seller === "Galeriden" ? "Kurumsal Galeri" : "Bireysel Satıcı"}</div>
        <button id="vehiclePhoneButton" class="primary-button full" onclick="revealVehiclePhone(${no})">Cep Telefonunu Göster</button>
        <button class="outline-button full" onclick="showDemoMessage('Mesaj Gönder')">Mesaj Gönder</button>
        <button class="outline-button full" onclick="showDemoMessage('Teklif Ver')">Teklif Ver</button>
      </aside>
    </div>

    <div class="detail-bottom">
      <section class="panel">
        <h2>Açıklama</h2>
        <p>${descriptionHtml}</p>
        <h2>Boya, Değişen ve Tramer Bilgisi</h2>
        ${damageDiagramTemplate(vehicle)}
      </section>

      <section class="panel">
        ${loanCalculatorTemplate(vehicle)}
      </section>
    </div>
    ${similarListingsTemplate(findSimilarVehicles(vehicle).map((item) => getListingSummary("vehicle", item)))}`;
  updateLoan(no);
}

function showVehiclePhoto(no, index) {
  const photos = findVehicle(no).getPhotos();
  galleryState.index = index;
  document.getElementById("vehicleMainPhoto").innerHTML = mainPhotoTemplate(photos, index);
  document.getElementById("vehiclePhotoCredit").innerHTML = photoCreditTemplate(photos[index].credit);
  document.querySelectorAll("#vehicleDetailView .thumb-button").forEach((button, buttonIndex) => {
    button.classList.toggle("active", buttonIndex === index);
  });
}

function revealVehiclePhone(no) {
  const lastDigits = String(no % 100).padStart(2, "0");
  const button = document.getElementById("vehiclePhoneButton");
  button.textContent = `0 (500) 000 00 ${lastDigits}`;
  button.classList.add("revealed");
}
