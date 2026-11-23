const writeOutput = (message) => {
  console.log(message);
  document.getElementById("output").textContent += message + "\n";
};

const DEBUG_MODE = false;

const formatPrice = (amount) => `${amount.toLocaleString("tr-TR")} TL`;

const formatDate = (dateText) =>
  new Date(`${dateText}T00:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

const getToday = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const COMPLEX_FEATURES = ["Site Güvenliği", "Ortak Havuz", "Site Otoparkı"];

const DISTRICT_CENTERS = {
  Aksu: [36.94, 30.84],
  Alanya: [36.544, 31.999],
  Döşemealtı: [37.03, 30.6],
  Kemer: [36.6, 30.56],
  Kepez: [36.93, 30.7],
  Konyaaltı: [36.87, 30.62],
  Manavgat: [36.787, 31.443],
  Muratpaşa: [36.885, 30.72],
  Serik: [36.917, 31.1],
};

const getDistrictLocation = (district) => {
  const [lat, lng] = DISTRICT_CENTERS[district] || [36.8969, 30.7133];
  const jitter = () => (Math.random() - 0.5) * 0.02;
  return [lat + jitter(), lng + jitter()];
};
const PHOTO_LABELS = ["Dış Cephe", "Salon", "Mutfak", "Yatak Odası", "Banyo"];

class Estate {
  constructor({
    no,
    title,
    type,
    district,
    neighborhood = "Merkez",
    monthlyRent,
    squareMeters,
    rooms,
    buildingAge = 0,
    floor = "Giriş Kat",
    heating = "Kombi (Doğalgaz)",
    furnished = false,
    inComplex = false,
    dues = 0,
    listedAt = getToday(),
    agent = "Belek Emlak Danışmanı",
    features = [],
    photos = [],
    photoHue = 200,
    urgent = false,
    featured = false,
    oldPrice = null,
    location = null,
  }) {
    this.no = no;
    this.title = title;
    this.type = type;
    this.district = district;
    this.neighborhood = neighborhood;
    this.monthlyRent = monthlyRent;
    this.squareMeters = squareMeters;
    this.rooms = rooms;
    this.buildingAge = buildingAge;
    this.floor = floor;
    this.heating = heating;
    this.furnished = furnished;
    this.inComplex = inComplex;
    this.dues = dues;
    this.listedAt = listedAt;
    this.agent = agent;
    this.features = features;
    this.photos = photos;
    this.photoHue = photoHue;
    this.urgent = urgent;
    this.featured = featured;
    this.oldPrice = oldPrice;
    this.location = location || getDistrictLocation(district);
    this.available = true;
  }

  getInfo() {
    return `İlan ${this.no} - ${this.title} (${this.district}) - Aylık Kira: ${formatPrice(this.monthlyRent)}`;
  }

  getAllFeatures() {
    return this.inComplex ? [...this.features, ...COMPLEX_FEATURES] : [...this.features];
  }

  getPhotos() {
    return PHOTO_LABELS.map((label, index) => ({
      label,
      src: this.photos[index],
      hue: this.photoHue + index * 14,
    }));
  }
}

const estateData = [
  {
    no: 1124560871,
    urgent: true,
    location: [36.8655, 30.6335],
    title: "KONYAALTI LİMAN'DA DENİZE 5 DK EŞYALI 1+1 KİRALIK DAİRE",
    type: "Daire",
    district: "Konyaaltı",
    neighborhood: "Liman Mh.",
    monthlyRent: 18000,
    squareMeters: 65,
    rooms: "1+1",
    buildingAge: 4,
    floor: "3. Kat",
    furnished: true,
    dues: 750,
    listedAt: "2026-10-20",
    agent: "Ahmet Kaya",
    features: ["Asansör", "Balkon", "Klima", "Ankastre Mutfak"],
    photos: ["apartment-1.jpg", "living-1.jpg", "kitchen-1.jpg", "bedroom-1.jpg", "bathroom-1.jpg"],
  },
  {
    no: 1124560872,
    oldPrice: 27500,
    location: [36.8645, 30.7795],
    title: "LARA'DA SİTE İÇİNDE HAVUZLU 2+1 KİRALIK DAİRE",
    type: "Daire",
    district: "Muratpaşa",
    neighborhood: "Güzeloba Mh.",
    monthlyRent: 25000,
    squareMeters: 110,
    rooms: "2+1",
    buildingAge: 8,
    floor: "2. Kat",
    inComplex: true,
    dues: 1500,
    listedAt: "2026-10-19",
    agent: "Elif Demir",
    features: ["Asansör", "Balkon", "Otopark"],
    photos: ["site-pool.jpg", "living-2.jpg", "kitchen-2.jpg", "bedroom-2.jpg", "bathroom-2.jpg"],
  },
  {
    no: 1124560873,
    location: [36.8985, 30.7255],
    title: "MURATPAŞA MERKEZDE OKULLARA YAKIN 3+1 GENİŞ DAİRE",
    type: "Daire",
    district: "Muratpaşa",
    neighborhood: "Kızılarık Mh.",
    monthlyRent: 28000,
    squareMeters: 145,
    rooms: "3+1",
    buildingAge: 12,
    floor: "4. Kat",
    dues: 600,
    listedAt: "2026-10-17",
    agent: "Ahmet Kaya",
    features: ["Asansör", "Balkon", "Ebeveyn Banyosu"],
    photos: ["apartment-2.jpg", "living-3.jpg", "kitchen-3.jpg", "bedroom-3.jpg", "bathroom-3.jpg"],
  },
  {
    no: 1124560874,
    urgent: true,
    location: [37.0262, 30.6008],
    title: "DÖŞEMEALTI'NDA BAHÇELİ 4+1 MÜSTAKİL EV",
    type: "Müstakil Ev",
    district: "Döşemealtı",
    neighborhood: "Yeniköy Mh.",
    monthlyRent: 32000,
    squareMeters: 180,
    rooms: "4+1",
    buildingAge: 6,
    floor: "Bahçe Katı",
    heating: "Yerden Isıtma",
    listedAt: "2026-10-15",
    agent: "Mehmet Yıldız",
    features: ["Bahçe", "Otopark", "Şömine", "Kiler"],
    photos: ["house-garden.jpg", "living-4.jpg", "kitchen-4.jpg", "bedroom-4.jpg", "bathroom-4.jpg"],
  },
  {
    no: 1124560875,
    featured: true,
    location: [36.859, 31.056],
    title: "BELEK'TE ÖZEL HAVUZLU EŞYALI LÜKS VİLLA",
    type: "Villa",
    district: "Serik",
    neighborhood: "Belek Mh.",
    monthlyRent: 65000,
    squareMeters: 260,
    rooms: "4+1",
    buildingAge: 3,
    floor: "Villa Katı",
    heating: "Yerden Isıtma",
    furnished: true,
    inComplex: true,
    dues: 2500,
    listedAt: "2026-10-21",
    agent: "Elif Demir",
    features: ["Özel Havuz", "Bahçe", "Akıllı Ev", "Klima"],
    photos: ["villa-pool.jpg", "living-5.jpg", "kitchen-5.jpg", "bedroom-5.jpg", "bathroom-5.jpg"],
  },
  {
    no: 1124560876,
    oldPrice: 15000,
    location: [36.9255, 30.702],
    title: "KEPEZ'DE ÖĞRENCİYE UYGUN EŞYALI 1+1 DAİRE",
    type: "Daire",
    district: "Kepez",
    neighborhood: "Göksu Mh.",
    monthlyRent: 13500,
    squareMeters: 55,
    rooms: "1+1",
    buildingAge: 10,
    floor: "1. Kat",
    furnished: true,
    dues: 300,
    listedAt: "2026-10-12",
    agent: "Mehmet Yıldız",
    features: ["Balkon", "Klima", "İnternet"],
    photos: ["apartment-3.jpg", "living-6.jpg", "kitchen-6.jpg", "bedroom-6.jpg", "bathroom-6.jpg"],
  },
  {
    no: 1124560877,
    featured: true,
    oldPrice: 42000,
    location: [36.8555, 30.607],
    title: "KONYAALTI HURMA'DA DENİZ MANZARALI 2+1 REZİDANS",
    type: "Rezidans",
    district: "Konyaaltı",
    neighborhood: "Hurma Mh.",
    monthlyRent: 38000,
    squareMeters: 95,
    rooms: "2+1",
    buildingAge: 2,
    floor: "7. Kat",
    heating: "Merkezi Sistem",
    furnished: true,
    inComplex: true,
    dues: 3200,
    listedAt: "2026-10-18",
    agent: "Ahmet Kaya",
    features: ["Asansör", "Deniz Manzarası", "Spor Salonu", "Kapalı Otopark"],
    photos: ["apartment-4.jpg", "living-7.jpg", "kitchen-7.jpg", "bedroom-7.jpg", "bathroom-2.jpg"],
  },
  {
    no: 1124560878,
    featured: true,
    location: [36.933, 30.808],
    title: "AKSU'DA YENİ BİNADA SIFIR 3+1 KİRALIK DAİRE",
    type: "Daire",
    district: "Aksu",
    neighborhood: "Altıntaş Mh.",
    monthlyRent: 22000,
    squareMeters: 130,
    rooms: "3+1",
    floor: "Yüksek Giriş",
    inComplex: true,
    dues: 900,
    listedAt: "2026-10-10",
    features: ["Asansör", "Balkon", "Çocuk Oyun Alanı"],
    photos: ["apartment-5.jpg", "living-8.jpg", "kitchen-1.jpg", "bedroom-3.jpg", "bathroom-4.jpg"],
  },
];

let estates = [];

const fetchEstates = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (estateData.length === 0) {
        reject(new Error("İlanlar sunucudan alınamadı."));
        return;
      }
      resolve(estateData.map((data) => new Estate(data)));
    }, 800);
  });

const publishListing = (listingData) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!(listingData.monthlyRent > 0)) {
        reject(new RangeError("Kira bedeli 0 TL'den büyük olmalıdır."));
        return;
      }
      const lastNo = Math.max(...estates.map(({ no }) => no));
      const newEstate = new Estate({ ...listingData, no: lastNo + 1 });
      estates = [newEstate, ...estates];
      resolve(newEstate);
    }, 800);
  });

function listAvailableEstates() {
  writeOutput("--- MÜSAİT İLAN LİSTESİ ---");
  for (const estate of estates) {
    if (estate.available) {
      writeOutput(estate.getInfo());
    }
  }
}

function findEstate(no) {
  return estates.find((estate) => estate.no === no);
}

function filterEstates({
  text = "",
  category = "Tümü",
  district = "",
  minPrice = 0,
  maxPrice = Infinity,
  rooms = [],
  furnishedOnly = false,
  favoritesOnly = false,
}) {
  const searchText = text.toLocaleLowerCase("tr-TR");

  return estates.filter((estate) => {
    const { no, title, type, district: estateDistrict, neighborhood, monthlyRent, furnished } = estate;
    const searchableText = `${no} ${title} ${estateDistrict} ${neighborhood}`.toLocaleLowerCase("tr-TR");

    const matchesText = searchableText.includes(searchText);
    const matchesCategory = category === "Tümü" || type === category;
    const matchesDistrict = district === "" || estateDistrict === district;
    const matchesPrice = monthlyRent >= minPrice && monthlyRent <= maxPrice;
    const matchesRooms = rooms.length === 0 || rooms.includes(estate.rooms);
    const matchesFurnished = !furnishedOnly || furnished;
    const matchesFavorites = !favoritesOnly || favorites.has(no);

    return matchesText && matchesCategory && matchesDistrict && matchesPrice && matchesRooms && matchesFurnished && matchesFavorites;
  });
}

function sortEstates(list, sortKey) {
  const sorted = [...list];

  if (sortKey === "priceAsc") {
    sorted.sort((a, b) => a.monthlyRent - b.monthlyRent);
  } else if (sortKey === "priceDesc") {
    sorted.sort((a, b) => b.monthlyRent - a.monthlyRent);
  } else if (sortKey === "sizeDesc") {
    sorted.sort((a, b) => b.squareMeters - a.squareMeters);
  } else {
    sorted.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
  }
  return sorted;
}

const getPriceStats = (list) => {
  const prices = list.map(({ monthlyRent }) => monthlyRent);
  return { lowest: Math.min(...prices), highest: Math.max(...prices) };
};
