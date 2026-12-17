const quickViewState = { kind: null, list: [], index: 0, photoIndex: 0 };

const quickViewButton = (kind, no) => `
  <button class="quick-view-button" title="Hızlı Bakış" onclick="openQuickView(event, '${kind}', ${no})">👁 Hızlı Bak</button>`;

function openQuickView(event, kind, no) {
  event.stopPropagation();
  const results = kind === "estate" ? lastEstateResults : lastVehicleResults;
  const index = results.findIndex((item) => item.no === no);
  const list = index === -1 ? [kind === "estate" ? findEstate(no) : findVehicle(no)] : results;

  Object.assign(quickViewState, { kind, list, index: Math.max(index, 0), photoIndex: 0 });
  renderQuickView();
  document.getElementById("quickViewModal").classList.remove("hidden");
}

function closeQuickView() {
  document.getElementById("quickViewModal").classList.add("hidden");
}

function moveQuickView(step) {
  const { list, index } = quickViewState;
  quickViewState.index = (index + step + list.length) % list.length;
  quickViewState.photoIndex = 0;
  renderQuickView();
}

function moveQuickViewPhoto(step) {
  const { list, index, photoIndex } = quickViewState;
  const total = list[index].getPhotos().length;
  quickViewState.photoIndex = (photoIndex + step + total) % total;
  renderQuickView();
}

function goToQuickViewDetail() {
  const { kind, list, index } = quickViewState;
  closeQuickView();
  openListing(kind, list[index].no);
}

function toggleQuickViewCompare(no) {
  if (compareSet.has(no)) {
    compareSet.delete(no);
  } else if (compareSet.size >= MAX_COMPARE) {
    showToast(`En fazla ${MAX_COMPARE} araç karşılaştırabilirsiniz.`, "error");
    return;
  } else {
    compareSet.add(no);
  }
  updateCompareBar();
  applyVehicleFilters(false);
  renderQuickView();
}

const estateQuickRows = (estate) => [
  ["Oda Sayısı", estate.rooms],
  ["m² (Brüt)", estate.squareMeters],
  ["Bulunduğu Kat", escapeHtml(estate.floor)],
  ["Isıtma", estate.heating],
  ["Eşyalı", estate.furnished ? "Evet" : "Hayır"],
  ["Aidat", estate.dues > 0 ? formatPrice(estate.dues) : "Yok"],
];

const vehicleQuickRows = (vehicle) => [
  ["Yıl", vehicle.year],
  ["KM", vehicle.km.toLocaleString("tr-TR")],
  ["Yakıt", vehicle.fuel],
  ["Vites", vehicle.gear],
  ["Motor Gücü", vehicle.enginePower],
  ["Tramer", vehicle.tramer > 0 ? formatPrice(vehicle.tramer) : "Yok"],
];

function quickViewActions(kind, no) {
  if (kind === "estate") {
    return favoriteButton(no, true);
  }
  const selected = compareSet.has(no);
  return `
    <button class="outline-button ${selected ? "selected" : ""}" onclick="toggleQuickViewCompare(${no})">
      ⇄ ${selected ? "Karşılaştırmadan Çıkar" : "Karşılaştırmaya Ekle"}
    </button>`;
}

function renderQuickView() {
  const { kind, list, index, photoIndex } = quickViewState;
  const item = list[index];
  const photos = item.getPhotos();
  const summary = getListingSummary(kind, item);
  const rows = kind === "estate" ? estateQuickRows(item) : vehicleQuickRows(item);
  const photoArrows = photos.length > 1
    ? `<button class="quick-photo-arrow prev" onclick="moveQuickViewPhoto(-1)">‹</button>
       <button class="quick-photo-arrow next" onclick="moveQuickViewPhoto(1)">›</button>`
    : "";

  document.getElementById("quickViewContent").innerHTML = `
    <div class="quick-view-body">
      <div class="quick-photo">
        ${photoTemplate(photos[photoIndex], "large")}
        ${photoArrows}
        <span class="photo-counter">${photoIndex + 1} / ${photos.length}</span>
      </div>
      <div class="quick-info">
        <span class="kind-tag ${kind}">${KIND_LABELS[kind]}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="detail-price">${priceWithDrop(summary.price, summary.oldPrice)}</div>
        <div class="badge-line">${dopingBadges(item)}</div>
        <div class="detail-location">${escapeHtml(summary.place)}</div>
        <dl class="quick-facts">
          ${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
        </dl>
        <div class="quick-actions">
          <button class="primary-button" onclick="goToQuickViewDetail()">İlan Detayına Git ›</button>
          ${quickViewActions(kind, item.no)}
        </div>
      </div>
    </div>
    <div class="quick-view-nav">
      <button class="outline-button" onclick="moveQuickView(-1)" ${list.length < 2 ? "disabled" : ""}>‹ Önceki İlan</button>
      <span class="muted">${index + 1} / ${list.length} ilan · ← → tuşlarıyla gezinebilirsiniz</span>
      <button class="outline-button" onclick="moveQuickView(1)" ${list.length < 2 ? "disabled" : ""}>Sonraki İlan ›</button>
    </div>`;
}

document.addEventListener("keydown", (event) => {
  const modalClosed = document.getElementById("quickViewModal").classList.contains("hidden");
  const lightboxOpen = !document.getElementById("lightbox").classList.contains("hidden");
  if (modalClosed || lightboxOpen) {
    return;
  }
  if (event.key === "ArrowLeft") {
    moveQuickView(-1);
  } else if (event.key === "ArrowRight") {
    moveQuickView(1);
  } else if (event.key === "Escape") {
    closeQuickView();
  }
});
