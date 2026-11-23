const PART_STATUSES = {
  original: { label: "Orijinal", className: "part-original" },
  local: { label: "Lokal Boyalı", className: "part-local" },
  painted: { label: "Boyalı", className: "part-painted" },
  changed: { label: "Değişmiş", className: "part-changed" },
};

const CAR_PARTS = [
  { key: "frontBumper", name: "Ön Tampon", x: 50, y: 8, width: 120, height: 24 },
  { key: "hood", name: "Motor Kaputu", x: 60, y: 36, width: 100, height: 72 },
  { key: "leftFrontFender", name: "Sol Ön Çamurluk", x: 20, y: 36, width: 36, height: 72 },
  { key: "rightFrontFender", name: "Sağ Ön Çamurluk", x: 164, y: 36, width: 36, height: 72 },
  { key: "leftFrontDoor", name: "Sol Ön Kapı", x: 20, y: 112, width: 36, height: 80 },
  { key: "rightFrontDoor", name: "Sağ Ön Kapı", x: 164, y: 112, width: 36, height: 80 },
  { key: "roof", name: "Tavan", x: 60, y: 136, width: 100, height: 112 },
  { key: "leftRearDoor", name: "Sol Arka Kapı", x: 20, y: 196, width: 36, height: 80 },
  { key: "rightRearDoor", name: "Sağ Arka Kapı", x: 164, y: 196, width: 36, height: 80 },
  { key: "leftRearFender", name: "Sol Arka Çamurluk", x: 20, y: 280, width: 36, height: 72 },
  { key: "rightRearFender", name: "Sağ Arka Çamurluk", x: 164, y: 280, width: 36, height: 72 },
  { key: "trunk", name: "Bagaj Kapağı", x: 60, y: 280, width: 100, height: 72 },
  { key: "rearBumper", name: "Arka Tampon", x: 50, y: 356, width: 120, height: 24 },
];

function damageDiagramTemplate(vehicle) {
  const parts = CAR_PARTS.map((part) => ({ ...part, status: vehicle.getPartStatus(part.key) }));
  const changedParts = parts.filter(({ status }) => status !== "original");

  const shapes = parts.map(({ name, x, y, width, height, status }) => `
    <rect class="car-part ${PART_STATUSES[status].className}" x="${x}" y="${y}" width="${width}" height="${height}" rx="8">
      <title>${name}: ${PART_STATUSES[status].label}</title>
    </rect>`).join("");

  const legend = Object.values(PART_STATUSES).map(({ label, className }) => `
    <span class="legend-item"><span class="legend-box ${className}"></span>${label}</span>`).join("");

  const partList = changedParts.length === 0
    ? `<p class="part-ok">✓ Araçta boyalı ya da değişen parça yoktur.</p>`
    : `<ul class="part-list">
        ${changedParts.map(({ name, status }) => `
          <li><span class="legend-box ${PART_STATUSES[status].className}"></span>${name}: <strong>${PART_STATUSES[status].label}</strong></li>`).join("")}
      </ul>`;

  return `
    <div class="damage-box">
      <svg class="car-diagram" viewBox="0 0 220 388" role="img" aria-label="Boya ve değişen parça şeması">
        <path class="car-glass" d="M64 112 H156 L150 134 H70 Z" />
        <path class="car-glass" d="M70 250 H150 L156 276 H64 Z" />
        ${shapes}
      </svg>
      <div class="damage-info">
        <div class="legend">${legend}</div>
        ${partList}
        <p class="tramer-line">Tramer kaydı: <strong>${vehicle.tramer > 0 ? formatPrice(vehicle.tramer) : "Yok"}</strong></p>
        <p class="muted small">Parçaların üzerine gelerek durumlarını görebilirsiniz.</p>
      </div>
    </div>`;
}

const LOAN_TERMS = [12, 24, 36, 48];
const LOAN_MONTHLY_RATE = 0.0299;

const calculateMonthlyPayment = (principal, months, monthlyRate = LOAN_MONTHLY_RATE) =>
  (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months);

function loanCalculatorTemplate(vehicle) {
  const suggestedDownPayment = Math.round((vehicle.price * 0.3) / 1000) * 1000;
  return `
    <h2>Taşıt Kredisi Hesaplama</h2>
    <form class="loan-form" novalidate onsubmit="event.preventDefault()">
      <label for="loanDownPayment">Peşinat (TL)</label>
      <input type="number" id="loanDownPayment" min="0" value="${suggestedDownPayment}" oninput="updateLoan(${vehicle.no})">
      <label for="loanTerm">Vade</label>
      <select id="loanTerm" onchange="updateLoan(${vehicle.no})">
        ${LOAN_TERMS.map((term) => `<option value="${term}" ${term === 36 ? "selected" : ""}>${term} ay</option>`).join("")}
      </select>
    </form>
    <div id="loanResult"></div>
    <p class="muted small">Aylık faiz oranı %${(LOAN_MONTHLY_RATE * 100).toLocaleString("tr-TR")} kabul edilmiştir. Örnek hesaplamadır, banka teklifi değildir.</p>`;
}

function updateLoan(no) {
  const { price } = findVehicle(no);
  const downPayment = Number(document.getElementById("loanDownPayment").value);
  const months = Number(document.getElementById("loanTerm").value);
  const resultBox = document.getElementById("loanResult");

  try {
    if (Number.isNaN(downPayment) || downPayment < 0) {
      throw new TypeError("Peşinat geçerli bir sayı olmalıdır.");
    }
    if (downPayment >= price) {
      throw new RangeError("Peşinat araç fiyatından küçük olmalıdır.");
    }
    const principal = price - downPayment;
    const monthlyPayment = calculateMonthlyPayment(principal, months);
    const totalPayment = monthlyPayment * months;

    resultBox.innerHTML = `
      <table class="summary-table loan-table">
        <tr><td>Kredi tutarı</td><td>${formatPrice(principal)}</td></tr>
        <tr><td>Toplam geri ödeme</td><td>${formatPrice(Math.round(totalPayment))}</td></tr>
        <tr class="total-row"><td>Aylık taksit (${months} ay)</td><td>${formatPrice(Math.round(monthlyPayment))}</td></tr>
      </table>`;
  } catch (error) {
    resultBox.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
  }
}

const MAX_COMPARE = 3;
const compareSet = new Set();

function toggleCompare(no, checkbox) {
  if (checkbox.checked && compareSet.size >= MAX_COMPARE) {
    checkbox.checked = false;
    showToast(`En fazla ${MAX_COMPARE} araç karşılaştırabilirsiniz.`, "error");
    return;
  }
  if (checkbox.checked) {
    compareSet.add(no);
  } else {
    compareSet.delete(no);
  }
  updateCompareBar();
}

function updateCompareBar() {
  const bar = document.getElementById("compareBar");
  const selected = [...compareSet].map(findVehicle);
  bar.classList.toggle("hidden", selected.length === 0);
  document.body.classList.toggle("compare-visible", selected.length > 0);
  document.getElementById("compareCount").textContent = `${selected.length} / ${MAX_COMPARE} araç seçildi`;
  document.getElementById("compareChips").innerHTML = selected.map(({ no, brand, series }) => `
    <span class="compare-chip">${brand} ${series}
      <button title="Çıkar" onclick="removeFromCompare(${no})">✕</button>
    </span>`).join("");
}

function removeFromCompare(no) {
  compareSet.delete(no);
  updateCompareBar();
  applyVehicleFilters(false);
}

function clearCompare() {
  compareSet.clear();
  updateCompareBar();
  applyVehicleFilters(false);
}

const COMPARE_ROWS = [
  { label: "Fiyat", value: ({ price }) => formatPrice(price), score: ({ price }) => -price },
  { label: "Yıl", value: ({ year }) => year, score: ({ year }) => year },
  { label: "KM", value: ({ km }) => formatKm(km), score: ({ km }) => -km },
  { label: "Yakıt", value: ({ fuel }) => fuel },
  { label: "Vites", value: ({ gear }) => gear },
  { label: "Kasa Tipi", value: ({ bodyType }) => bodyType },
  { label: "Motor Gücü", value: ({ enginePower }) => enginePower, score: ({ enginePower }) => parseInt(enginePower, 10) },
  { label: "Renk", value: ({ color }) => color },
  { label: "Tramer", value: ({ tramer }) => (tramer > 0 ? formatPrice(tramer) : "Yok"), score: ({ tramer }) => -tramer },
  {
    label: "Boyalı / Değişen",
    value: (vehicle) => `${Object.keys(vehicle.damage).length} parça`,
    score: (vehicle) => -Object.keys(vehicle.damage).length,
  },
  { label: "Konum", value: ({ city, district }) => `${city} / ${district}` },
];

function openCompareModal() {
  const selected = [...compareSet].map(findVehicle);
  if (selected.length < 2) {
    showToast("Karşılaştırmak için en az 2 araç seçin.", "error");
    return;
  }

  const header = selected.map((vehicle) => {
    const [cover] = vehicle.getPhotos();
    return `
      <th onclick="closeCompareModal(); openVehicleDetail(${vehicle.no})">
        ${photoTemplate(cover, "card")}
        <span class="compare-title">${escapeHtml(vehicle.title)}</span>
      </th>`;
  }).join("");

  const rows = COMPARE_ROWS.map(({ label, value, score }) => {
    const best = score ? Math.max(...selected.map(score)) : null;
    const cells = selected.map((vehicle) => {
      const isBest = score && score(vehicle) === best;
      return `<td class="${isBest ? "best-value" : ""}">${value(vehicle)}</td>`;
    }).join("");
    return `<tr><th>${label}</th>${cells}</tr>`;
  }).join("");

  document.getElementById("compareContent").innerHTML = `
    <table class="compare-table">
      <thead><tr><th></th>${header}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="muted small">Yeşil hücreler o özellikte en iyi değeri gösterir.</p>`;
  document.getElementById("compareModal").classList.remove("hidden");
}

function closeCompareModal() {
  document.getElementById("compareModal").classList.add("hidden");
}
