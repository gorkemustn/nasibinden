const paginate = (list, page, pageSize) => {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;
  return { pageItems: list.slice(start, start + pageSize), currentPage, totalPages };
};

function paginationTemplate(currentPage, totalPages, handlerName) {
  if (totalPages <= 1) {
    return "";
  }
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  return `
    <nav class="pagination">
      <button ${currentPage === 1 ? "disabled" : ""} onclick="${handlerName}(${currentPage - 1})">‹ Önceki</button>
      ${pages.map((page) => `
        <button class="${page === currentPage ? "active" : ""}" onclick="${handlerName}(${page})">${page}</button>`).join("")}
      <button ${currentPage === totalPages ? "disabled" : ""} onclick="${handlerName}(${currentPage + 1})">Sonraki ›</button>
    </nav>`;
}

const dopingBadges = ({ urgent, oldPrice }) => `
  ${urgent ? `<span class="doping-badge urgent">ACİL ACİL</span>` : ""}
  ${oldPrice ? `<span class="doping-badge price-drop">⬇ FİYATI DÜŞTÜ</span>` : ""}`;

const priceWithDrop = (price, oldPrice) =>
  oldPrice ? `<span class="old-price">${formatPrice(oldPrice)}</span>${formatPrice(price)}` : formatPrice(price);

const dropPercent = (price, oldPrice) => Math.round((1 - price / oldPrice) * 100);

const getListingSummary = (kind, item) => {
  const { no, title, oldPrice, urgent, featured, listedAt } = item;
  const [cover] = item.getPhotos();
  if (kind === "estate") {
    return {
      kind, no, title, oldPrice, urgent, featured, listedAt, cover,
      price: item.monthlyRent,
      place: `${item.district} / ${item.neighborhood}`,
    };
  }
  return {
    kind, no, title, oldPrice, urgent, featured, listedAt, cover,
    price: item.price,
    place: `${item.city} / ${item.district}`,
  };
};

const openListing = (kind, no) => (kind === "estate" ? openDetail(no) : openVehicleDetail(no));

const smallCardTemplate = ({ kind, no, title, price, oldPrice, place, cover }) => `
  <article class="small-card" onclick="openListing('${kind}', ${no})">
    ${photoTemplate(cover, "card")}
    <div class="small-card-body">
      <span class="small-card-title">${escapeHtml(title)}</span>
      <span class="col-price">${priceWithDrop(price, oldPrice)}</span>
      <span class="muted small">${escapeHtml(place)}</span>
    </div>
  </article>`;
