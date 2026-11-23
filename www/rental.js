function calculateTotalRent(monthlyRent, monthCount) {
  return monthlyRent * monthCount;
}

const calculateDeposit = (monthlyRent) => monthlyRent * 2;

const calculateCommission = (amount, rate = 0.1) => amount * rate;

const rentals = new Map();
const customers = new Set();

const ERROR_TITLES = {
  Error: "Hata",
  TypeError: "Geçersiz değer",
  RangeError: "Aralık dışı değer",
};

function validateRentalForm({ firstName, lastName, age, monthCount }) {
  if (firstName === "" || lastName === "") {
    throw new Error("Ad ve soyad alanları boş bırakılamaz.");
  }
  if (Number.isNaN(age) || age <= 0) {
    throw new TypeError("Yaş alanına geçerli bir sayı girin.");
  }
  if (!Number.isInteger(monthCount) || monthCount < 1 || monthCount > 36) {
    throw new RangeError("Kiralama süresi 1 ile 36 ay arasında olmalıdır.");
  }
}

const sendRentalRequest = (customer, estate) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!customer.isAdult()) {
        reject(new Error("18 yaşından küçükler kiralama yapamaz."));
      } else if (!estate.available) {
        reject(new Error("Bu ilan artık müsait değil."));
      } else {
        resolve(`TLP-${Date.now().toString().slice(-6)}`);
      }
    }, 1000);
  });

async function rentEstate(estateNo) {
  const estate = findEstate(estateNo);
  const resultBox = document.getElementById("rentalResult");
  const submitButton = document.getElementById("rentButton");

  const formValues = {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    age: Number(document.getElementById("age").value),
    monthCount: Number(document.getElementById("monthCount").value),
  };

  if (DEBUG_MODE) {
    debugger;
  }

  writeOutput("=== KİRALAMA DETAYLARI ===");

  try {
    if (!estate) {
      throw new Error("İlan bulunamadı.");
    }
    validateRentalForm(formValues);

    const { firstName, lastName, age, monthCount } = formValues;
    const customer = new Customer(firstName, lastName, age);
    writeOutput(`Müşteri: ${customer.fullName()}`);

    submitButton.disabled = true;
    submitButton.textContent = "Talep gönderiliyor...";
    resultBox.innerHTML = `<div class="alert alert-info">Talebiniz ${estateOffice.name} ofisine iletiliyor...</div>`;

    const requestNo = await sendRentalRequest(customer, estate);

    const totalRent = calculateTotalRent(estate.monthlyRent, monthCount);
    const deposit = calculateDeposit(estate.monthlyRent);
    const commission = calculateCommission(totalRent);
    const grandTotal = totalRent + deposit + commission;

    estate.available = false;
    rentals.set(estate.no, { customerName: customer.fullName(), monthCount, grandTotal });
    customers.add(customer.fullName());

    writeOutput(`İlan: ${estate.getInfo()}`);
    writeOutput(`Süre: ${monthCount} ay`);
    writeOutput("Durum: Onaylandı");
    writeOutput(`Toplam Kira: ${formatPrice(totalRent)}`);
    writeOutput(`Depozito: ${formatPrice(deposit)}`);
    writeOutput(`Komisyon: ${formatPrice(commission)}`);
    writeOutput(`Genel Toplam: ${formatPrice(grandTotal)}`);

    resultBox.innerHTML = `
      <div class="alert alert-success">
        <strong>Kiralama talebiniz onaylandı!</strong>
        <span class="muted small">Talep No: ${requestNo}</span>
        <table class="summary-table">
          <tr><td>Müşteri</td><td>${escapeHtml(customer.fullName())}</td></tr>
          <tr><td>Süre</td><td>${monthCount} ay</td></tr>
          <tr><td>Toplam Kira</td><td>${formatPrice(totalRent)}</td></tr>
          <tr><td>Depozito (2 aylık kira)</td><td>${formatPrice(deposit)}</td></tr>
          <tr><td>Komisyon (%10)</td><td>${formatPrice(commission)}</td></tr>
          <tr class="total-row"><td>Genel Toplam</td><td>${formatPrice(grandTotal)}</td></tr>
        </table>
      </div>`;
    showToast("Kiralama talebiniz onaylandı.", "success");
  } catch (error) {
    writeOutput(`Durum: Reddedildi (${error.message})`);
    console.error(`${error.name}: ${error.message}`);
    resultBox.innerHTML = `
      <div class="alert alert-error">
        <strong>${ERROR_TITLES[error.name] || "Hata"}:</strong> ${error.message}
        <span class="muted small">(${error.name})</span>
      </div>`;
  } finally {
    if (estate) {
      submitButton.disabled = !estate.available;
      submitButton.textContent = estate.available ? "Kiralama Talebi Gönder" : "Bu ilan kiralandı";
      updateDetailStatus(estate);
    }
  }
}

function listRentals() {
  writeOutput("=== KİRALANAN İLANLAR ===");
  if (rentals.size === 0) {
    writeOutput("Henüz kiralama yapılmadı.");
  }
  for (const [estateNo, { customerName, monthCount, grandTotal }] of rentals) {
    writeOutput(`İlan ${estateNo} -> ${customerName} (${monthCount} ay, ${formatPrice(grandTotal)})`);
  }
  writeOutput(`Toplam Kiralama: ${rentals.size}`);
  writeOutput(`Farklı Müşteri Sayısı: ${customers.size}`);
  showRentalsView();
}
