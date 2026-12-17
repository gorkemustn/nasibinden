const CATEGORIES = ["Tümü", "Daire", "Rezidans", "Müstakil Ev", "Villa"];
const ROOM_OPTIONS = ["1+1", "2+1", "3+1", "4+1"];
const ANTALYA_DISTRICTS = ["Aksu", "Alanya", "Döşemealtı", "Kemer", "Kepez", "Konyaaltı", "Manavgat", "Muratpaşa", "Serik"];

let selectedCategory = "Tümü";
let viewMode = "table";
let favoritesOnly = false;
let searchText = "";
let estatePage = 1;
let lastEstateResults = [];

const photoTemplate = ({ label, src, hue }, size = "") => {
  if (src) {
    return `
      <div class="photo ${size}">
        <img src="images/${src}" alt="${label}" loading="lazy">
        ${label ? `<span>${label}</span>` : ""}
      </div>`;
  }
  return `
  <div class="photo ${size}" style="background: linear-gradient(135deg, hsl(${hue} 55% 62%), hsl(${hue + 35} 45% 40%));">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 30 L32 10 L56 30 V56 H8 Z" fill="rgba(255,255,255,0.88)" />
      <rect x="27" y="38" width="10" height="18" fill="hsl(${hue} 35% 38%)" />
      <rect x="14" y="34" width="8" height="8" fill="hsl(${hue} 35% 38%)" />
      <rect x="42" y="34" width="8" height="8" fill="hsl(${hue} 35% 38%)" />
    </svg>
    <span>${label}</span>
  </div>`;
};

const favoriteButton = (no, withLabel = false) => `
  <button class="favorite-button ${favorites.has(no) ? "active" : ""}" data-favorite="${no}"
    title="Favorilere ekle" onclick="onFavoriteClick(event, ${no})">
    <span class="star">${favorites.has(no) ? "★" : "☆"}</span>${withLabel ? " Favorilerime Ekle" : ""}
  </button>`;

let toastTimer;
const showToast = (message, type = "info") => {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast toast-${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = "toast hidden";
  }, 2800);
};

const showDemoMessage = (featureName) => showToast(`"${featureName}" bu demo sürümünde aktif değil.`);

const SECTIONS = ["homeView", "listView", "detailView", "rentalsView", "vehicleView", "vehicleDetailView"];
const ESTATE_SECTIONS = ["listView", "detailView", "rentalsView"];

function showSection(sectionId) {
  for (const id of SECTIONS) {
    document.getElementById(id).classList.toggle("hidden", id !== sectionId);
  }
  document.getElementById("estateTab").classList.toggle("active", ESTATE_SECTIONS.includes(sectionId));
  document.getElementById("vehicleTab").classList.toggle("active", sectionId.startsWith("vehicle"));
  updateBottomNav(sectionId);
  window.scrollTo(0, 0);
}

function setBreadcrumb(...parts) {
  const links = parts.map((part) => `<span>${escapeHtml(part)}</span>`);
  document.getElementById("breadcrumb").innerHTML = [`<a href="#" onclick="goHome(); return false;">Anasayfa</a>`, ...links].join(" › ");
}

function renderCategories() {
  document.getElementById("categoryList").innerHTML = CATEGORIES.map((category) => {
    const count = category === "Tümü" ? estates.length : estates.filter(({ type }) => type === category).length;
    return `
      <li>
        <button class="${category === selectedCategory ? "active" : ""}" onclick="selectCategory('${category}')">
          ${category} <span class="muted">(${count})</span>
        </button>
      </li>`;
  }).join("");
}

function renderDistrictOptions() {
  const select = document.getElementById("districtFilter");
  const currentValue = select.value;
  const districts = [...new Set(estates.map(({ district }) => district))].sort((a, b) => a.localeCompare(b, "tr"));
  select.innerHTML = `<option value="">Tüm İlçeler</option>` + districts.map((district) => `<option>${district}</option>`).join("");
  select.value = districts.includes(currentValue) ? currentValue : "";
}

function renderRoomOptions() {
  document.getElementById("roomFilter").innerHTML = ROOM_OPTIONS.map((room) => `
    <label class="checkbox-line"><input type="checkbox" value="${room}"> ${room}</label>`).join("");
}

function renderModalOptions() {
  document.getElementById("listingType").innerHTML = CATEGORIES.slice(1).map((type) => `<option>${type}</option>`).join("");
  document.getElementById("listingDistrict").innerHTML = ANTALYA_DISTRICTS.map((district) => `<option>${district}</option>`).join("");
  document.getElementById("listingRooms").innerHTML = ROOM_OPTIONS.map((room) => `<option>${room}</option>`).join("");
}

function getCriteria() {
  const minInput = document.getElementById("minPrice");
  const maxInput = document.getElementById("maxPrice");
  let minPrice = Number(minInput.value) || 0;
  let maxPrice = Number(maxInput.value) || Infinity;

  if (minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
    minInput.value = minPrice;
    maxInput.value = maxPrice;
    showToast("Minimum fiyat maksimumdan büyüktü, değerler yer değiştirildi.");
  }

  const rooms = [...document.querySelectorAll("#roomFilter input:checked")].map(({ value }) => value);

  return {
    text: searchText,
    category: selectedCategory,
    district: document.getElementById("districtFilter").value,
    minPrice,
    maxPrice,
    rooms,
    furnishedOnly: document.getElementById("furnishedFilter").checked,
    favoritesOnly,
  };
}

function applyFilters(resetPage = true) {
  if (resetPage) {
    estatePage = 1;
  }
  const sortKey = document.getElementById("sortSelect").value;
  const results = sortEstates(filterEstates(getCriteria()), sortKey);
  lastEstateResults = results;
  renderCategories();
  renderSummary(results);
  renderListings(results);
}

function renderSummary(results) {
  let title = "Antalya Kiralık Konut İlanları";
  if (favoritesOnly) {
    title = "Favori İlanlarım";
  } else if (selectedCategory !== "Tümü") {
    title = `Antalya Kiralık ${selectedCategory} İlanları`;
  }
  document.getElementById("resultTitle").textContent = title;

  const summary = document.getElementById("resultSummary");
  if (results.length === 0) {
    summary.textContent = "Aramanıza uygun ilan bulunamadı.";
    return;
  }
  const { lowest, highest } = getPriceStats(results);
  const searchInfo = searchText ? ` · "${escapeHtml(searchText)}" araması` : "";
  summary.innerHTML = `<strong>${results.length}</strong> ilan bulundu · Kira aralığı: ${formatPrice(lowest)} - ${formatPrice(highest)}${searchInfo}`;
}

function goToEstatePage(page) {
  estatePage = page;
  applyFilters(false);
  document.getElementById("listView").scrollIntoView({ behavior: "smooth" });
}

function renderListings(results) {
  const container = document.getElementById("listingContainer");
  destroyEstateMap();

  if (results.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Aradığınız kriterlere uygun ilan bulunamadı.</p>
        <button class="outline-button" onclick="clearFilters()">Filtreleri Temizle</button>
      </div>`;
    return;
  }

  if (viewMode === "map") {
    renderEstateMap(results);
    return;
  }

  const pageSize = Number(document.getElementById("pageSizeSelect").value);
  const { pageItems, currentPage, totalPages } = paginate(results, estatePage, pageSize);
  estatePage = currentPage;
  const pagination = paginationTemplate(currentPage, totalPages, "goToEstatePage");

  if (viewMode === "gallery") {
    container.innerHTML = `<div class="gallery-grid">${pageItems.map(galleryCardTemplate).join("")}</div>${pagination}`;
    return;
  }

  container.innerHTML = `
    <table class="listing-table estate-table">
      <thead>
        <tr>
          <th></th>
          <th>İlan Başlığı</th>
          <th>m² (Brüt)</th>
          <th>Oda Sayısı</th>
          <th>Fiyat</th>
          <th>İlan Tarihi</th>
          <th>İlçe / Mahalle</th>
          <th></th>
        </tr>
      </thead>
      <tbody>${pageItems.map(tableRowTemplate).join("")}</tbody>
    </table>
    ${pagination}`;
}

const rentedBadge = (available) => (available ? "" : `<span class="badge">KİRALANDI</span>`);

function tableRowTemplate(estate) {
  const { no, title, squareMeters, rooms, monthlyRent, oldPrice, listedAt, district, neighborhood, available, featured } = estate;
  const [cover] = estate.getPhotos();
  const [day, month, year] = formatDate(listedAt).split(" ");

  return `
    <tr class="${available ? "" : "rented"} ${featured ? "featured-row" : ""}" onclick="openDetail(${no})">
      <td class="col-photo">${photoTemplate(cover, "thumb")}</td>
      <td class="col-title">
        <a href="#" onclick="return false;">${escapeHtml(title)}</a> ${rentedBadge(available)}
        <div class="badge-line">${dopingBadges(estate)}${quickViewButton("estate", no)}</div>
      </td>
      <td>${squareMeters}</td>
      <td>${rooms}</td>
      <td class="col-price">${priceWithDrop(monthlyRent, oldPrice)}</td>
      <td class="col-date">${day} ${month}<br>${year}</td>
      <td class="col-location">${district}<br>${escapeHtml(neighborhood)}</td>
      <td>${favoriteButton(no)}</td>
    </tr>`;
}

function galleryCardTemplate(estate) {
  const { no, title, squareMeters, rooms, monthlyRent, oldPrice, district, available, featured } = estate;
  const [cover] = estate.getPhotos();

  return `
    <article class="gallery-card ${available ? "" : "rented"} ${featured ? "featured-card" : ""}" onclick="openDetail(${no})">
      ${photoTemplate(cover, "card")}
      <div class="gallery-card-body">
        <a href="#" onclick="return false;">${escapeHtml(title)}</a>
        <div class="badge-line">${dopingBadges(estate)}</div>
        <div class="muted">${rooms} · ${squareMeters} m² · ${district}</div>
        <div class="gallery-card-footer">
          <span class="col-price">${priceWithDrop(monthlyRent, oldPrice)}</span>
          ${rentedBadge(available)}
          ${quickViewButton("estate", no)}
          ${favoriteButton(no)}
        </div>
      </div>
    </article>`;
}

function setViewMode(mode) {
  viewMode = mode;
  document.getElementById("tableViewButton").classList.toggle("active", mode === "table");
  document.getElementById("galleryViewButton").classList.toggle("active", mode === "gallery");
  document.getElementById("mapViewButton").classList.toggle("active", mode === "map");
  document.getElementById("pageSizeSelect").disabled = mode === "map";
  applyFilters();
}

function selectCategory(category) {
  selectedCategory = category;
  applyFilters();
}

function searchListings(event) {
  event.preventDefault();
  const text = document.getElementById("searchInput").value.trim();
  rememberSearch(text);
  hideSuggestions();
  const onVehiclePage = document.getElementById("vehicleTab").classList.contains("active");
  const onHomePage = !document.getElementById("homeView").classList.contains("hidden");
  const vehicleMatchesMore = onHomePage && countVehicleMatches(text) > countEstateMatches(text);

  if (onVehiclePage || vehicleMatchesMore) {
    vehicleSearchText = text;
    showVehicleView();
    return;
  }
  searchText = text;
  favoritesOnly = false;
  showListView();
}

function clearFilters() {
  selectedCategory = "Tümü";
  favoritesOnly = false;
  searchText = "";
  document.getElementById("searchInput").value = "";
  document.getElementById("districtFilter").value = "";
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  document.getElementById("furnishedFilter").checked = false;
  document.querySelectorAll("#roomFilter input").forEach((input) => {
    input.checked = false;
  });
  applyFilters();
}

function toggleFilters(sectionId) {
  const isOpen = document.getElementById(sectionId).classList.toggle("filters-open");
  if (isOpen) {
    document.getElementById(sectionId).scrollIntoView({ behavior: "smooth" });
  }
}

function showListView() {
  setBreadcrumb("Emlak", "Konut", "Kiralık");
  showSection("listView");
  applyFilters();
}

function goHome() {
  showHomeView();
}

function openEstateList(category = "Tümü") {
  clearFilters();
  selectedCategory = category;
  showListView();
}

const countEstateMatches = (text) => filterEstates({ text }).length;

function showFavorites() {
  favoritesOnly = true;
  showListView();
}

function updateFavoriteCount() {
  document.querySelectorAll("[data-favorite-count]").forEach((element) => {
    element.textContent = favorites.size;
  });
  document.getElementById("navFavoriteBadge").classList.toggle("hidden", favorites.size === 0);
}

function onFavoriteClick(event, no) {
  event.stopPropagation();
  const added = toggleFavorite(no);
  updateFavoriteCount();
  document.querySelectorAll(`[data-favorite="${no}"]`).forEach((button) => {
    button.classList.toggle("active", added);
    button.querySelector(".star").textContent = added ? "★" : "☆";
  });
  showToast(added ? "İlan favorilerinize eklendi." : "İlan favorilerinizden çıkarıldı.", added ? "success" : "info");
  if (favoritesOnly && !document.getElementById("listView").classList.contains("hidden")) {
    applyFilters();
  }
}

function openDetail(no) {
  const estate = findEstate(no);
  if (!estate) {
    showToast("İlan bulunamadı.", "error");
    return;
  }
  addToRecentlyViewed("estate", no);
  increaseViewCount("estate", no);
  renderDetail(estate);
  setBreadcrumb("Emlak", "Konut", "Kiralık", estate.type, estate.district);
  showSection("detailView");
}

function renderDetail(estate) {
  const {
    no, title, type, district, neighborhood, monthlyRent, squareMeters, rooms,
    buildingAge, floor, heating, furnished, inComplex, dues, listedAt, agent, available,
  } = estate;
  const photos = estate.getPhotos();
  setGallery(photos);

  const infoRows = [
    ["İlan No", no],
    ["İlan Tarihi", formatDate(listedAt)],
    ["Emlak Tipi", `Kiralık ${type}`],
    ["m² (Brüt)", squareMeters],
    ["Oda Sayısı", rooms],
    ["Bina Yaşı", buildingAge === 0 ? "0 (Yeni)" : buildingAge],
    ["Bulunduğu Kat", escapeHtml(floor)],
    ["Isıtma", heating],
    ["Eşyalı", furnished ? "Evet" : "Hayır"],
    ["Site İçerisinde", inComplex ? "Evet" : "Hayır"],
    ["Aidat", dues > 0 ? formatPrice(dues) : "Yok"],
    ["Kimden", "Emlak Ofisinden"],
  ];

  const description = `
    ${estateOffice.name} güvencesiyle ${district} ${escapeHtml(neighborhood)} bölgesinde
    ${squareMeters} m², ${rooms} kiralık ${type.toLocaleLowerCase("tr-TR")}.
    Bina ${buildingAge === 0 ? "yeni yapılmıştır" : `${buildingAge} yaşındadır`} ve
    ${furnished ? "eşyalı" : "eşyasız"} olarak kiraya verilmektedir.
    ${inComplex ? "Site içerisinde yer almaktadır." : ""}`;

  document.getElementById("detailView").innerHTML = `
    <div class="detail-header">
      <h1>${escapeHtml(title)}</h1>
      <div class="detail-actions">
        ${favoriteButton(no, true)}
        ${shareReportButtons("estate", no)}
        <button class="outline-button" onclick="showListView()">‹ İlanlara Dön</button>
      </div>
    </div>
    ${listingStatsTemplate("estate", no)}

    <div class="detail-grid">
      <div class="gallery">
        <div id="mainPhoto" class="main-photo zoomable" onclick="openLightbox(galleryState.index)">${mainPhotoTemplate(photos, 0)}</div>
        <div class="thumbnails">
          ${photos.map((photo, index) => `
            <button class="thumb-button ${index === 0 ? "active" : ""}" onclick="showGalleryPhoto(${no}, ${index})">
              ${photoTemplate(photo, "mini")}
            </button>`).join("")}
        </div>
      </div>

      <div class="detail-info">
        <div class="detail-price">${priceWithDrop(monthlyRent, estate.oldPrice)} <span id="detailStatus">${rentedBadge(available)}</span></div>
        <div class="badge-line">${dopingBadges(estate)}</div>
        <div class="detail-location">Antalya / ${district} / ${escapeHtml(neighborhood)}</div>
        <table class="info-table">
          ${infoRows.map(([label, value]) => `<tr><th>${label}</th><td>${value}</td></tr>`).join("")}
        </table>
      </div>

      <aside class="seller-card">
        <div class="avatar">${getInitials(agent)}</div>
        <div class="seller-name">${escapeHtml(agent)}</div>
        <div class="muted">${estateOffice.name}</div>
        <div class="muted small">Hesap açma tarihi: ${estateOffice.memberSince}</div>
        <button id="phoneButton" class="primary-button full" onclick="revealPhone()">Cep Telefonunu Göster</button>
        <button class="outline-button full" onclick="showDemoMessage('Mesaj Gönder')">Mesaj Gönder</button>
        <p class="muted small">${estateOffice.address}</p>
      </aside>
    </div>

    <div class="detail-bottom">
      <section class="panel">
        <h2>Açıklama</h2>
        <p>${description}</p>
        <h2>Özellikler</h2>
        <ul class="feature-list">
          ${estate.getAllFeatures().map((feature) => `<li>✓ ${escapeHtml(feature)}</li>`).join("")}
        </ul>
      </section>

      <section class="panel rental-box">
        <h2>Online Kiralama Talebi</h2>
        <form novalidate onsubmit="event.preventDefault(); rentEstate(${no});">
          <label for="firstName">Adınız</label>
          <input type="text" id="firstName">
          <label for="lastName">Soyadınız</label>
          <input type="text" id="lastName">
          <div class="form-row">
            <div>
              <label for="age">Yaşınız</label>
              <input type="number" id="age" min="1">
            </div>
            <div>
              <label for="monthCount">Kaç Ay?</label>
              <input type="number" id="monthCount" min="1" max="36">
            </div>
          </div>
          <p class="muted small">Depozito 2 aylık kira, komisyon toplam kiranın %10'udur.</p>
          <button type="submit" id="rentButton" class="primary-button full" ${available ? "" : "disabled"}>
            ${available ? "Kiralama Talebi Gönder" : "Bu ilan kiralandı"}
          </button>
        </form>
        <div id="rentalResult"></div>
      </section>
    </div>
    ${similarListingsTemplate(findSimilarEstates(estate).map((item) => getListingSummary("estate", item)))}`;
}

const mainPhotoTemplate = (photos, index) => `
  ${photoTemplate(photos[index], "large")}
  <span class="photo-counter">${index + 1} / ${photos.length}</span>
  <span class="zoom-hint">🔍 Büyütmek için tıklayın</span>`;

function showGalleryPhoto(no, index) {
  const photos = findEstate(no).getPhotos();
  galleryState.index = index;
  document.getElementById("mainPhoto").innerHTML = mainPhotoTemplate(photos, index);
  document.querySelectorAll(".thumb-button").forEach((button, buttonIndex) => {
    button.classList.toggle("active", buttonIndex === index);
  });
}

function revealPhone() {
  const button = document.getElementById("phoneButton");
  button.textContent = estateOffice.phone;
  button.classList.add("revealed");
}

function updateDetailStatus(estate) {
  const status = document.getElementById("detailStatus");
  if (status) {
    status.innerHTML = rentedBadge(estate.available);
  }
  applyFilters();
}

function showRentalsView() {
  const rentalRows = [...rentals].map(([estateNo, { customerName, monthCount, grandTotal }]) => {
    const { title } = findEstate(estateNo);
    return `
      <tr onclick="openDetail(${estateNo})">
        <td>${estateNo}</td>
        <td class="col-title"><a href="#" onclick="return false;">${escapeHtml(title)}</a></td>
        <td>${escapeHtml(customerName)}</td>
        <td>${monthCount} ay</td>
        <td class="col-price">${formatPrice(grandTotal)}</td>
      </tr>`;
  }).join("");
  const customerNames = [...customers].map(escapeHtml).join(", ");

  document.getElementById("rentalsView").innerHTML = `
    <div class="panel">
      <div class="detail-header">
        <h1>Kiralamalarım</h1>
        <button class="outline-button" onclick="showListView()">‹ İlanlara Dön</button>
      </div>
      ${rentals.size === 0
        ? `<div class="empty-state"><p>Henüz kiralama yapılmadı. Bir ilan açıp "Kiralama Talebi Gönder" butonunu kullanabilirsiniz.</p></div>`
        : `
          <p class="muted">Toplam kiralama: <strong>${rentals.size}</strong> · Farklı müşteri: <strong>${customers.size}</strong> (${customerNames})</p>
          <table class="listing-table">
            <thead><tr><th>İlan No</th><th>İlan</th><th>Müşteri</th><th>Süre</th><th>Genel Toplam</th></tr></thead>
            <tbody>${rentalRows}</tbody>
          </table>`}
    </div>`;

  setBreadcrumb("Hesabım", "Kiralamalarım");
  showSection("rentalsView");
}

function openListingModal() {
  document.getElementById("listingError").classList.add("hidden");
  document.getElementById("listingModal").classList.remove("hidden");
}

function closeListingModal() {
  document.getElementById("listingModal").classList.add("hidden");
}

function validateListingForm({ title, squareMeters }) {
  if (title.length < 10) {
    throw new Error("İlan başlığı en az 10 karakter olmalıdır.");
  }
  if (!(squareMeters >= 20 && squareMeters <= 1000)) {
    throw new RangeError("Metrekare 20 ile 1000 arasında olmalıdır.");
  }
}

function submitListing(event) {
  event.preventDefault();
  const errorBox = document.getElementById("listingError");
  const publishButton = document.getElementById("publishButton");

  const listingData = {
    title: document.getElementById("listingTitle").value.trim().toLocaleUpperCase("tr-TR"),
    type: document.getElementById("listingType").value,
    district: document.getElementById("listingDistrict").value,
    neighborhood: document.getElementById("listingNeighborhood").value.trim() || undefined,
    monthlyRent: Number(document.getElementById("listingRent").value),
    squareMeters: Number(document.getElementById("listingSize").value),
    rooms: document.getElementById("listingRooms").value,
    furnished: document.getElementById("listingFurnished").checked,
    photoHue: Math.floor(Math.random() * 360),
  };

  try {
    validateListingForm(listingData);
  } catch (error) {
    errorBox.textContent = `${ERROR_TITLES[error.name] || "Hata"}: ${error.message}`;
    errorBox.classList.remove("hidden");
    return;
  }

  errorBox.classList.add("hidden");
  publishButton.disabled = true;
  publishButton.textContent = "İlan yayınlanıyor...";

  publishListing(listingData)
    .then((newEstate) => {
      writeOutput(`Yeni ilan yayınlandı: ${newEstate.getInfo()}`);
      document.getElementById("listingForm").reset();
      closeListingModal();
      renderDistrictOptions();
      showToast(`İlanınız yayında! İlan No: ${newEstate.no}`, "success");
      openDetail(newEstate.no);
    })
    .catch((error) => {
      console.error(error);
      errorBox.textContent = `${ERROR_TITLES[error.name] || "Hata"}: ${error.message}`;
      errorBox.classList.remove("hidden");
    })
    .finally(() => {
      publishButton.disabled = false;
      publishButton.textContent = "İlanı Yayınla";
    });
}
