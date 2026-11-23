const galleryState = { photos: [], index: 0 };

function setGallery(photos) {
  galleryState.photos = photos;
  galleryState.index = 0;
}

const lightboxPhotoTemplate = (photo) =>
  photo.src ? `<img src="images/${photo.src}" alt="${photo.label}">` : photoTemplate(photo, "large");

function renderLightbox() {
  const { photos, index } = galleryState;
  const photo = photos[index];
  document.getElementById("lightboxImage").innerHTML = lightboxPhotoTemplate(photo);
  document.getElementById("lightboxCounter").textContent = `${index + 1} / ${photos.length}`;
  document.getElementById("lightboxCaption").innerHTML = photo.credit ? photoCreditTemplate(photo.credit) : escapeHtml(photo.label);
  document.getElementById("lightboxPrev").disabled = photos.length < 2;
  document.getElementById("lightboxNext").disabled = photos.length < 2;
}

function openLightbox(index = 0) {
  if (galleryState.photos.length === 0) {
    return;
  }
  galleryState.index = index;
  renderLightbox();
  document.getElementById("lightbox").classList.remove("hidden");
}

function moveLightbox(step) {
  const total = galleryState.photos.length;
  galleryState.index = (galleryState.index + step + total) % total;
  renderLightbox();
}

function closeLightbox() {
  document.getElementById("lightbox").classList.add("hidden");
}

document.addEventListener("keydown", (event) => {
  if (document.getElementById("lightbox").classList.contains("hidden")) {
    return;
  }
  if (event.key === "ArrowLeft") {
    moveLightbox(-1);
  } else if (event.key === "ArrowRight") {
    moveLightbox(1);
  } else if (event.key === "Escape") {
    closeLightbox();
  }
});

const listingStatsTemplate = (kind, no) => {
  const { views, favoriteCount } = getListingStats(kind, no);
  return `
    <div class="listing-stats">
      <span>İlan No: <strong>${no}</strong></span>
      <span>👁 <strong>${views.toLocaleString("tr-TR")}</strong> görüntülenme</span>
      <span>★ <strong>${favoriteCount}</strong> kişi favoriye ekledi</span>
    </div>`;
};

const byScoreThenPrice = (a, b) => b.score - a.score || a.priceGap - b.priceGap;

function findSimilarEstates(estate) {
  return estates
    .filter((other) => other.no !== estate.no)
    .map((other) => ({
      item: other,
      score: (other.district === estate.district ? 2 : 0) + (other.type === estate.type ? 1 : 0),
      priceGap: Math.abs(other.monthlyRent - estate.monthlyRent),
    }))
    .sort(byScoreThenPrice)
    .slice(0, 4)
    .map(({ item }) => item);
}

function findSimilarVehicles(vehicle) {
  return vehicles
    .filter((other) => other.no !== vehicle.no)
    .map((other) => ({
      item: other,
      score: (other.brand === vehicle.brand ? 2 : 0) + (other.bodyType === vehicle.bodyType ? 1 : 0),
      priceGap: Math.abs(other.price - vehicle.price),
    }))
    .sort(byScoreThenPrice)
    .slice(0, 4)
    .map(({ item }) => item);
}

const similarListingsTemplate = (summaries) => `
  <section class="panel similar-section">
    <h2>Benzer İlanlar</h2>
    <div class="small-card-grid">${summaries.map(smallCardTemplate).join("")}</div>
  </section>`;

const shareReportButtons = (kind, no) => `
  <button class="outline-button" onclick="openShareModal('${kind}', ${no})">⤴ Paylaş</button>
  <button class="text-button report-button" onclick="openReportModal('${kind}', ${no})">⚠ Şikayet Et</button>`;

const getListingLink = (kind, no) => `${location.href.split("#")[0]}#${kind}-${no}`;

function openShareModal(kind, no) {
  const link = getListingLink(kind, no);
  const item = kind === "estate" ? findEstate(no) : findVehicle(no);
  const text = encodeURIComponent(`${item.title} - ${link}`);

  document.getElementById("shareLink").value = link;
  document.getElementById("shareWhatsapp").href = `https://wa.me/?text=${text}`;
  document.getElementById("shareX").href = `https://twitter.com/intent/tweet?text=${text}`;
  document.getElementById("shareFacebook").href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  document.getElementById("shareModal").classList.remove("hidden");
}

function closeShareModal() {
  document.getElementById("shareModal").classList.add("hidden");
}

async function copyShareLink() {
  const input = document.getElementById("shareLink");
  try {
    await navigator.clipboard.writeText(input.value);
    showToast("İlan linki kopyalandı.", "success");
  } catch (error) {
    input.select();
    showToast("Otomatik kopyalanamadı. Link seçildi, Ctrl + C ile kopyalayabilirsiniz.");
  }
}

let reportTarget = null;

function openReportModal(kind, no) {
  reportTarget = { kind, no };
  document.getElementById("reportForm").reset();
  document.getElementById("reportError").classList.add("hidden");
  document.getElementById("reportListingNo").textContent = no;
  document.getElementById("reportModal").classList.remove("hidden");
}

function closeReportModal() {
  document.getElementById("reportModal").classList.add("hidden");
}

const sendReport = (report) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(`SKY-${String(report.no).slice(-4)}${Date.now().toString().slice(-3)}`), 700);
  });

async function submitReport(event) {
  event.preventDefault();
  const errorBox = document.getElementById("reportError");
  const submitButton = document.getElementById("reportSubmitButton");
  const reason = document.querySelector('input[name="reportReason"]:checked');
  const note = document.getElementById("reportNote").value.trim();

  try {
    if (!reason) {
      throw new Error("Lütfen bir şikayet sebebi seçin.");
    }
    if (reason.value === "Diğer" && note.length < 10) {
      throw new RangeError("'Diğer' seçildiğinde en az 10 karakterlik açıklama yazın.");
    }
    submitButton.disabled = true;
    submitButton.textContent = "Gönderiliyor...";
    const reportNo = await sendReport({ ...reportTarget, reason: reason.value, note });
    writeOutput(`Şikayet alındı: ${reportNo} - İlan ${reportTarget.no} (${reason.value})`);
    closeReportModal();
    showToast(`Şikayetiniz alındı. Takip No: ${reportNo}`, "success");
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("hidden");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Şikayeti Gönder";
  }
}

function openFromHash() {
  const match = location.hash.match(/^#(estate|vehicle)-(\d+)$/);
  if (!match) {
    return false;
  }
  const [, kind, no] = match;
  const exists = kind === "estate" ? findEstate(Number(no)) : findVehicle(Number(no));
  if (!exists) {
    return false;
  }
  openListing(kind, Number(no));
  return true;
}
