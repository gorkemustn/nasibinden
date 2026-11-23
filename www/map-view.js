let estateMap = null;

function destroyEstateMap() {
  if (estateMap) {
    estateMap.remove();
    estateMap = null;
  }
}

const mapPopupTemplate = (estate) => {
  const { no, title, monthlyRent, oldPrice, district, neighborhood } = estate;
  const [cover] = estate.getPhotos();
  return `
    <div class="map-popup">
      ${photoTemplate(cover, "card")}
      <strong>${escapeHtml(title)}</strong>
      <span class="col-price">${priceWithDrop(monthlyRent, oldPrice)}</span>
      <span class="muted small">${district} / ${escapeHtml(neighborhood)}</span>
      <button class="primary-button full" onclick="openDetail(${no})">İlanı Gör</button>
    </div>`;
};

function renderEstateMap(results) {
  const container = document.getElementById("listingContainer");

  try {
    if (typeof L === "undefined") {
      throw new Error("Harita yüklenemedi. Harita için internet bağlantısı gerekiyor.");
    }
    container.innerHTML = `<div id="estateMap" class="estate-map"></div>`;
    estateMap = L.map("estateMap", { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap katkıcıları",
    }).addTo(estateMap);

    const markers = results.map((estate) => {
      const icon = L.divIcon({
        className: "map-pin-wrapper",
        html: `<div class="map-pin ${estate.available ? "" : "rented"} ${estate.featured ? "featured" : ""}">${formatPrice(estate.monthlyRent)}</div>`,
        iconSize: null,
      });
      return L.marker(estate.location, { icon }).bindPopup(mapPopupTemplate(estate), { minWidth: 220 });
    });

    const group = L.featureGroup(markers).addTo(estateMap);
    estateMap.fitBounds(group.getBounds().pad(0.15));
  } catch (error) {
    console.error(error);
    container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}
