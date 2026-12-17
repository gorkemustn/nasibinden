const NAV_SECTIONS = {
  home: ["homeView"],
  estate: ["listView", "detailView", "rentalsView"],
  vehicle: ["vehicleView", "vehicleDetailView"],
};

function updateBottomNav(sectionId) {
  const activeKey = Object.keys(NAV_SECTIONS).find((key) => NAV_SECTIONS[key].includes(sectionId));
  document.querySelectorAll("#bottomNav [data-nav]").forEach((button) => {
    button.classList.toggle("active", button.dataset.nav === activeKey);
  });
}

const accountLinkTemplate = ({ icon, label, detail, handler }) => `
  <li>
    <button onclick="closeAccountSheet(); ${handler}">
      <span class="sheet-icon">${icon}</span>
      <span class="sheet-label">${label}</span>
      ${detail ? `<span class="sheet-detail">${detail}</span>` : ""}
      <span class="sheet-arrow">›</span>
    </button>
  </li>`;

function openAccountSheet() {
  const links = [
    { icon: "☆", label: "Favorilerim", detail: `${favorites.size} ilan`, handler: "showFavorites()" },
    { icon: "🔑", label: "Kiralamalarım", detail: `${rentals.size} kiralama`, handler: "listRentals()" },
    { icon: "🕘", label: "Son Gezdiğim İlanlar", detail: `${recentlyViewed.length} ilan`, handler: "showRecentlyViewed()" },
    { icon: "⇄", label: "Araç Karşılaştırma", detail: `${compareSet.size} araç seçili`, handler: "openVehicleList()" },
    { icon: "👤", label: "Giriş Yap", detail: "", handler: "showDemoMessage('Giriş Yap')" },
    { icon: "＋", label: "Hesap Aç", detail: "", handler: "showDemoMessage('Hesap Aç')" },
  ];
  document.getElementById("accountLinks").innerHTML = links.map(accountLinkTemplate).join("");
  document.getElementById("accountSheet").classList.remove("hidden");
}

function closeAccountSheet() {
  document.getElementById("accountSheet").classList.add("hidden");
}

function showRecentlyViewed() {
  goHome();
  document.getElementById("homeRecent").scrollIntoView({ behavior: "smooth", block: "center" });
}
