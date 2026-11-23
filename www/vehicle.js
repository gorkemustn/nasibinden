class Vehicle {
  constructor({
    no,
    title,
    brand,
    series,
    model,
    year,
    km,
    fuel,
    gear,
    bodyType,
    enginePower,
    color,
    price,
    city = "Antalya",
    district = "Merkez",
    listedAt = getToday(),
    seller = "Sahibinden",
    sellerName,
    heavyDamage = false,
    swap = false,
    description = "",
    photos = [],
    urgent = false,
    featured = false,
    oldPrice = null,
    damage = {},
    tramer = 0,
  }) {
    this.no = no;
    this.title = title;
    this.brand = brand;
    this.series = series;
    this.model = model;
    this.year = year;
    this.km = km;
    this.fuel = fuel;
    this.gear = gear;
    this.bodyType = bodyType;
    this.enginePower = enginePower;
    this.color = color;
    this.price = price;
    this.city = city;
    this.district = district;
    this.listedAt = listedAt;
    this.seller = seller;
    this.sellerName = sellerName;
    this.heavyDamage = heavyDamage;
    this.swap = swap;
    this.description = description;
    this.photos = photos;
    this.urgent = urgent;
    this.featured = featured;
    this.oldPrice = oldPrice;
    this.damage = damage;
    this.tramer = tramer;
  }

  getPartStatus(partKey) {
    return this.damage[partKey] || "original";
  }

  getInfo() {
    return `İlan ${this.no} - ${this.title} - ${formatPrice(this.price)}`;
  }

  getPhotos() {
    return this.photos.map((fileName, index) => ({
      label: "",
      src: `cars/${fileName}`,
      hue: 210 + index * 20,
      credit: VEHICLE_PHOTO_CREDITS[fileName],
    }));
  }
}

const formatKm = (km) => `${km.toLocaleString("tr-TR")} km`;

const vehicleData = [
  {
    no: 1187340001,
    featured: true,
    damage: { frontBumper: "painted" },
    tramer: 12500,
    title: "SERSERİDEN SERSERİYE BMW 3.20i M SPORT G20",
    brand: "BMW",
    series: "3 Serisi",
    model: "320i M Sport",
    year: 2020,
    km: 78500,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "170 hp",
    color: "Siyah",
    price: 2950000,
    district: "Muratpaşa",
    listedAt: "2026-10-21",
    sellerName: "Kaan Yıldırım",
    description: `Araba da serseri, ben de serseriyim; birbirimize çok iyi geldik ama yollarımızı ayırma vakti geldi.
      Bakımları yetkili serviste yapıldı, lastikler yeni. Gece sahil yolunda dolaşmaya alışkın, egzoz sesi mahallede bilinir.
      Ruhu serseri olana satılır. "Hanım beğenmedi" diyecek olan aramasın.`,
    photos: ["bmw-1.jpg", "bmw-2.jpg"],
  },
  {
    no: 1187340002,
    oldPrice: 720000,
    damage: { frontBumper: "painted", rightFrontFender: "changed", hood: "local" },
    tramer: 18750,
    title: "UZMAN ÇAVUŞ KASA HONDA CIVIC 1.6 i-VTEC FD6 LPG'Lİ",
    brand: "Honda",
    series: "Civic",
    model: "1.6 i-VTEC Premium",
    year: 2009,
    km: 245000,
    fuel: "LPG & Benzin",
    gear: "Manuel",
    bodyType: "Sedan",
    enginePower: "125 hp",
    color: "Beyaz",
    price: 685000,
    city: "Ankara",
    district: "Etimesgut",
    listedAt: "2026-10-21",
    sellerName: "Murat Demir",
    swap: true,
    description: `Uzman çavuş kasa diye boşuna demiyorlar: 17'lik jantlar, cam filmi ve o meşhur duruş tam yerinde.
      LPG'si yeni muayeneli, motor yağ yakmaz, vites geçişleri tereyağı gibi.
      Tayinim çıktığı için satıyorum. Takasa açığım, alt model araçlarla değerlendirilir.`,
    photos: ["civic-fd6-1.jpg", "civic-fd6-2.jpg", "civic-fd6-3.jpg"],
  },
  {
    no: 1187340003,
    featured: true,
    title: "ÖĞRETMENDEN TEMİZ KIRMIZI VOLKSWAGEN POLO 1.0 TSI",
    brand: "Volkswagen",
    series: "Polo",
    model: "1.0 TSI Comfortline",
    year: 2019,
    km: 68000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Hatchback/5",
    enginePower: "95 hp",
    color: "Kırmızı",
    price: 1085000,
    city: "İzmir",
    district: "Karşıyaka",
    listedAt: "2026-10-21",
    sellerName: "Ayşe Öztürk",
    description: `Emekli sınıf öğretmeninden, sadece okul ile ev arasında kullanılmıştır.
      Arka koltukta karne ve ödev dosyalarından başka bir şey taşınmadı, içinde sigara içilmedi.
      Bakımları zamanında yapıldı. Pazarlık payı vardır ama kırmızı kalemle yazdığım fiyatın çok altına inmem.`,
    photos: ["polo-1.jpg", "polo-2.jpg", "polo-3.jpg"],
  },
  {
    no: 1187340004,
    featured: true,
    title: "DOKTORDAN HATASIZ BOYASIZ TOYOTA COROLLA 1.6 VISION",
    brand: "Toyota",
    series: "Corolla",
    model: "1.6 Vision",
    year: 2021,
    km: 41000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "132 hp",
    color: "Beyaz",
    price: 1395000,
    city: "Ankara",
    district: "Çankaya",
    listedAt: "2026-10-20",
    sellerName: "Dr. Mehmet Kaya",
    description: `Doktordan hatasız, boyasız, değişensiz. Hastane ile ev arasında kullanıldı, nöbet çıkışlarında bile 90'ı geçmedi.
      Tüm bakımları yetkili serviste yapıldı, faturaları mevcuttur.
      Araçta antiseptik kokusu dışında hiçbir koku yoktur.`,
    photos: ["corolla-1.jpg"],
  },
  {
    no: 1187340005,
    urgent: true,
    damage: { hood: "changed", leftRearDoor: "painted", roof: "local", trunk: "painted", rearBumper: "changed" },
    title: "MUADİLİ YOK! KOLEKSİYONLUK TOFAŞ ŞAHİN 1.6 S",
    brand: "Tofaş",
    series: "Şahin",
    model: "1.6 S",
    year: 1998,
    km: 312000,
    fuel: "LPG & Benzin",
    gear: "Manuel",
    bodyType: "Sedan",
    enginePower: "83 hp",
    color: "Beyaz",
    price: 285000,
    city: "Konya",
    district: "Selçuklu",
    listedAt: "2026-10-20",
    sellerName: "Hüseyin Usta",
    swap: true,
    description: `Muadili yok, bu temizlikte bir daha bulamazsınız! Motor ilk günkü gibi, sadece iki kere rektifiye oldu.
      Kapıyı kapatınca güven veren o tok ses hâlâ yerinde. Pencere kolları takırdamaz (bir tanesi hariç).
      Murat 131 ile takas düşünülebilir, abartı tekliflere kapalıyım.`,
    photos: ["sahin-1.jpg", "sahin-2.jpg"],
  },
  {
    no: 1187340006,
    damage: { leftFrontFender: "local", rightRearFender: "painted" },
    title: "EMEKLİ AMCADAN KAPALI GARAJ ARABASI RENAULT 12 TOROS",
    brand: "Renault",
    series: "R 12",
    model: "Toros 1.4",
    year: 1993,
    km: 198000,
    fuel: "Benzin",
    gear: "Manuel",
    bodyType: "Station Wagon",
    enginePower: "68 hp",
    color: "Beyaz",
    price: 245000,
    city: "Eskişehir",
    district: "Tepebaşı",
    listedAt: "2026-10-20",
    sellerName: "Necati Amca",
    description: `Emekli PTT memuru amcadan, 30 yıldır kapalı garajda duruyor.
      Sadece bayram ziyaretlerinde ve pazar kahvaltılarında kullanıldı. Bagajı bir köy bahçesinin bütün meyvesini taşır.
      Kaputu açan herkes tamir edebilir. Amca, aracı alana bir de çay ısmarlar.`,
    photos: ["toros-1.jpg", "toros-2.jpg"],
  },
  {
    no: 1187340007,
    urgent: true,
    title: "SAHİBİNDEN HATASIZ 2021 FIAT EGEA 1.4 FIRE URBAN",
    brand: "Fiat",
    series: "Egea",
    model: "1.4 Fire Urban",
    year: 2021,
    km: 54000,
    fuel: "Benzin",
    gear: "Manuel",
    bodyType: "Sedan",
    enginePower: "95 hp",
    color: "Beyaz",
    price: 845000,
    district: "Kepez",
    listedAt: "2026-10-19",
    sellerName: "Emre Şahin",
    description: `Aracım hatasız, boyasız ve değişensizdir. Tüm bakımları yetkili serviste yapıldı.
      Kış lastikleriyle birlikte verilecektir. Ciddi alıcılar aranabilir.`,
    photos: ["egea-1.jpg", "egea-2.jpg"],
  },
  {
    no: 1187340008,
    title: "2022 RENAULT CLIO 1.0 TCE TOUCH X-TRONIC 25.000 KM'DE",
    brand: "Renault",
    series: "Clio",
    model: "1.0 TCe Touch",
    year: 2022,
    km: 25000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Hatchback/5",
    enginePower: "90 hp",
    color: "Mavi",
    price: 1040000,
    city: "İstanbul",
    district: "Kadıköy",
    listedAt: "2026-10-19",
    seller: "Galeriden",
    sellerName: "Kadıköy Oto Plaza",
    description: `Galerimizden 25.000 km'de, garantisi devam eden Clio. Kredi ve takas imkânı mevcuttur.
      Araç ekspertiz raporuyla birlikte teslim edilir.`,
    photos: ["clio-1.jpg"],
  },
  {
    no: 1187340009,
    oldPrice: 1320000,
    damage: { rightRearFender: "local" },
    tramer: 6400,
    title: "HONDA CIVIC 1.6 i-VTEC ECO ELEGANCE 2020 FABRİKA LPG'Lİ",
    brand: "Honda",
    series: "Civic",
    model: "1.6 i-VTEC Eco Elegance",
    year: 2020,
    km: 96000,
    fuel: "LPG & Benzin",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "125 hp",
    color: "Beyaz",
    price: 1265000,
    city: "Bursa",
    district: "Nilüfer",
    listedAt: "2026-10-18",
    sellerName: "Serkan Arslan",
    description: `Fabrikasyon LPG'li, ekonomik ve masrafsız. Sağ arka çamurlukta lokal boya mevcuttur, başka işlem yoktur.
      Yağ ve filtre bakımları yeni yapıldı.`,
    photos: ["civic-fc5-1.jpg"],
  },
  {
    no: 1187340010,
    featured: true,
    title: "VOLKSWAGEN PASSAT 1.5 TSI BUSINESS DSG 2020 BAKIMLI",
    brand: "Volkswagen",
    series: "Passat",
    model: "1.5 TSI Business",
    year: 2020,
    km: 88000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "150 hp",
    color: "Beyaz",
    price: 1790000,
    city: "Ankara",
    district: "Yenimahalle",
    listedAt: "2026-10-18",
    seller: "Galeriden",
    sellerName: "Başkent Otomotiv",
    description: `Tüm bakımları yetkili serviste yapılmış Passat. Hayalet gösterge, geri görüş kamerası ve adaptif hız sabitleyici mevcuttur.
      Kredi kartına taksit imkânı vardır.`,
    photos: ["passat-1.jpg", "passat-2.jpg"],
  },
  {
    no: 1187340011,
    oldPrice: 1975000,
    title: "2024 TOGG T10X V2 RWD UZUN MENZİL HATASIZ",
    brand: "Togg",
    series: "T10X",
    model: "V2 RWD Uzun Menzil",
    year: 2024,
    km: 18000,
    fuel: "Elektrik",
    gear: "Otomatik",
    bodyType: "SUV",
    enginePower: "218 hp",
    color: "Siyah",
    price: 1890000,
    city: "İstanbul",
    district: "Ataşehir",
    listedAt: "2026-10-17",
    sellerName: "Burak Aydın",
    description: `Ön siparişle alındı, hatasız ve boyasızdır. Ev tipi şarj ünitesi araçla birlikte verilecektir.
      Garantisi devam etmektedir.`,
    photos: ["togg-1.jpg", "togg-2.jpg"],
  },
  {
    no: 1187340012,
    featured: true,
    title: "MERCEDES-BENZ C 200 D AMG 2019 BOYASIZ",
    brand: "Mercedes-Benz",
    series: "C Serisi",
    model: "C 200 d AMG",
    year: 2019,
    km: 112000,
    fuel: "Dizel",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "160 hp",
    color: "Beyaz",
    price: 2350000,
    city: "İzmir",
    district: "Bornova",
    listedAt: "2026-10-16",
    seller: "Galeriden",
    sellerName: "Ege Premium Otomotiv",
    description: `Boyasız, değişensiz, tramer kaydı yoktur. Ambiyans aydınlatma, elektrikli bagaj ve hafızalı koltuklar mevcuttur.`,
    photos: ["c200-1.jpg", "c200-2.jpg"],
  },
  {
    no: 1187340013,
    title: "TOYOTA C-HR 1.8 HYBRID FLAME X-PACK 2021",
    brand: "Toyota",
    series: "C-HR",
    model: "1.8 Hybrid Flame X-Pack",
    year: 2021,
    km: 47000,
    fuel: "Hibrit",
    gear: "Otomatik",
    bodyType: "SUV",
    enginePower: "122 hp",
    color: "Kırmızı",
    price: 1520000,
    district: "Konyaaltı",
    listedAt: "2026-10-15",
    sellerName: "Zeynep Çelik",
    description: `Şehir içinde 4 litre civarı yakar. Hatasız, ilk sahibinden. Tüm bakımlar yetkili serviste yapıldı.`,
    photos: ["chr-1.jpg"],
  },
  {
    no: 1187340014,
    damage: { hood: "local", frontBumper: "local" },
    tramer: 3200,
    title: "HYUNDAI i20 1.4 MPI ELITE OTOMATİK 2021",
    brand: "Hyundai",
    series: "i20",
    model: "1.4 MPI Elite",
    year: 2021,
    km: 39000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Hatchback/5",
    enginePower: "100 hp",
    color: "Beyaz",
    price: 935000,
    city: "Kocaeli",
    district: "İzmit",
    listedAt: "2026-10-14",
    sellerName: "Elif Koç",
    description: `Şehir içi kullanım için ideal, temiz ve bakımlı. Kaput ön tampon lokal boyalıdır, değişen parça yoktur.`,
    photos: ["i20-1.jpg"],
  },
  {
    no: 1187340015,
    damage: { leftFrontDoor: "painted", rightFrontFender: "painted" },
    tramer: 9800,
    title: "FORD FOCUS 1.5 TDCI TITANIUM 2019 DEĞİŞENSİZ",
    brand: "Ford",
    series: "Focus",
    model: "1.5 TDCi Titanium",
    year: 2019,
    km: 124000,
    fuel: "Dizel",
    gear: "Otomatik",
    bodyType: "Hatchback/5",
    enginePower: "120 hp",
    color: "Beyaz",
    price: 1020000,
    city: "Mersin",
    district: "Yenişehir",
    listedAt: "2026-10-13",
    sellerName: "Onur Yılmaz",
    description: `Değişensiz, iki parça boyalı. Triger seti ve bakımları yeni yapıldı. Uzun yolda 5 litre yakar.`,
    photos: ["focus-1.jpg"],
  },
  {
    no: 1187340016,
    urgent: true,
    title: "PEUGEOT 3008 1.5 BLUEHDI ALLURE 2020 CAM TAVAN",
    brand: "Peugeot",
    series: "3008",
    model: "1.5 BlueHDi Allure",
    year: 2020,
    km: 92000,
    fuel: "Dizel",
    gear: "Otomatik",
    bodyType: "SUV",
    enginePower: "130 hp",
    color: "Gri",
    price: 1680000,
    district: "Muratpaşa",
    listedAt: "2026-10-12",
    seller: "Galeriden",
    sellerName: "Akdeniz Oto Galeri",
    description: `Panoramik cam tavan, i-Cockpit ve geri görüş kamerası mevcuttur. Araç ekspertiz garantilidir.`,
    photos: ["3008-1.jpg"],
  },
  {
    no: 1187340017,
    title: "DACIA DUSTER 1.5 DCI 4X4 PRESTIGE 2020",
    brand: "Dacia",
    series: "Duster",
    model: "1.5 dCi 4x4 Prestige",
    year: 2020,
    km: 108000,
    fuel: "Dizel",
    gear: "Manuel",
    bodyType: "SUV",
    enginePower: "115 hp",
    color: "Gri",
    price: 1150000,
    city: "Erzurum",
    district: "Yakutiye",
    listedAt: "2026-10-11",
    sellerName: "Ahmet Kurt",
    description: `4x4 çekiş, kışın karlı yolların korkusu yok. Yazlık ve kışlık lastik takımları mevcuttur.`,
    photos: ["duster-1.jpg"],
  },
  {
    no: 1187340018,
    damage: { leftFrontDoor: "painted" },
    tramer: 4500,
    title: "RENAULT MEGANE 1.5 DCI JOY EDC 2018 İLK SAHİBİNDEN",
    brand: "Renault",
    series: "Megane",
    model: "1.5 dCi Joy",
    year: 2018,
    km: 135000,
    fuel: "Dizel",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "110 hp",
    color: "Beyaz",
    price: 865000,
    city: "Gaziantep",
    district: "Şehitkamil",
    listedAt: "2026-10-10",
    sellerName: "Hakan Polat",
    description: `İlk sahibinden, tüm bakımları kayıtlıdır. Sol ön kapı boyalıdır. Ekonomik ve masrafsız bir araçtır.`,
    photos: ["megane-1.jpg", "megane-2.jpg"],
  },
  {
    no: 1187340019,
    oldPrice: 860000,
    damage: { rearBumper: "local" },
    tramer: 2100,
    title: "OPEL ASTRA 1.6 CDTI DYNAMIC 2017 OTOMATİK",
    brand: "Opel",
    series: "Astra",
    model: "1.6 CDTI Dynamic",
    year: 2017,
    km: 142000,
    fuel: "Dizel",
    gear: "Otomatik",
    bodyType: "Hatchback/5",
    enginePower: "136 hp",
    color: "Siyah",
    price: 825000,
    city: "Samsun",
    district: "Atakum",
    listedAt: "2026-10-09",
    sellerName: "Yusuf Tekin",
    swap: true,
    description: `Sunroof, ısıtmalı direksiyon ve koltuklar mevcuttur. Takas olur.`,
    photos: ["astra-1.jpg"],
  },
  {
    no: 1187340020,
    title: "AUDI A3 SEDAN 35 TFSI S LINE 2021",
    brand: "Audi",
    series: "A3",
    model: "A3 Sedan 35 TFSI S Line",
    year: 2021,
    km: 36000,
    fuel: "Benzin",
    gear: "Otomatik",
    bodyType: "Sedan",
    enginePower: "150 hp",
    color: "Siyah",
    price: 2180000,
    city: "İstanbul",
    district: "Beşiktaş",
    listedAt: "2026-10-08",
    seller: "Galeriden",
    sellerName: "Boğaziçi Premium Cars",
    description: `S Line paket, dijital gösterge ve LED farlar mevcuttur. Garantisi devam etmektedir.`,
    photos: ["a3-1.jpg"],
  },
];

let vehicles = [];

const fetchVehicles = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (vehicleData.length === 0) {
        reject(new Error("Vasıta ilanları sunucudan alınamadı."));
        return;
      }
      resolve(vehicleData.map((data) => new Vehicle(data)));
    }, 600);
  });

function findVehicle(no) {
  return vehicles.find((vehicle) => vehicle.no === no);
}

function filterVehicles({
  text = "",
  brand = "Tümü",
  minPrice = 0,
  maxPrice = Infinity,
  minYear = 0,
  maxYear = Infinity,
  fuels = [],
  gears = [],
}) {
  const searchText = text.toLocaleLowerCase("tr-TR");

  return vehicles.filter((vehicle) => {
    const { no, title, brand: vehicleBrand, series, model, price, year, fuel, gear } = vehicle;
    const searchableText = `${no} ${title} ${vehicleBrand} ${series} ${model}`.toLocaleLowerCase("tr-TR");

    return (
      searchableText.includes(searchText) &&
      (brand === "Tümü" || vehicleBrand === brand) &&
      price >= minPrice &&
      price <= maxPrice &&
      year >= minYear &&
      year <= maxYear &&
      (fuels.length === 0 || fuels.includes(fuel)) &&
      (gears.length === 0 || gears.includes(gear))
    );
  });
}

function sortVehicles(list, sortKey) {
  const sorted = [...list];

  if (sortKey === "priceAsc") {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortKey === "priceDesc") {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortKey === "yearDesc") {
    sorted.sort((a, b) => b.year - a.year);
  } else if (sortKey === "kmAsc") {
    sorted.sort((a, b) => a.km - b.km);
  } else {
    sorted.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
  }
  return sorted;
}

const VEHICLE_PHOTO_CREDITS = {
  "3008-1.jpg": { artist: "Rundvald", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Peugeot3008II-av-byRundvald.jpg" },
  "a3-1.jpg": { artist: "Vauxford", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2020_Audi_A3_S_Line_35_TFSi_Saloon_1.5_Front.jpg" },
  "astra-1.jpg": { artist: "KGC626", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2017_Opel_Astra_K_CDTI_Sports_Tourer_Dynamic_Napred.jpg" },
  "bmw-1.jpg": { artist: "Tokumeigakarinoaoshima", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:BMW_320i_M_Sport_(G20)_front.jpg" },
  "bmw-2.jpg": { artist: "Dinkun Chen", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:BMW_3_SERIES_SEDAN_(G20)_China_(5).jpg" },
  "c200-1.jpg": { artist: "OSX", license: "Public domain", page: "https://commons.wikimedia.org/wiki/File:2015_Mercedes-Benz_C_200_(W_205)_sedan_(2015-07-06)_01.jpg" },
  "c200-2.jpg": { artist: "OSX", license: "Public domain", page: "https://commons.wikimedia.org/wiki/File:2015_Mercedes-Benz_C_200_(W_205)_sedan_(2015-07-06)_02.jpg" },
  "chr-1.jpg": { artist: "MercurySable99", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2021_Toyota_C-HR_XLE,_front_left,_05-24-2025.jpg" },
  "civic-fc5-1.jpg": { artist: "Firzafp", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2017_Honda_Civic_parked_in_SMB_II_International_Airport_(2).jpg" },
  "civic-fd6-1.jpg": { artist: "M.rJirapat", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2007-2008_Honda_Civic_(FD)_1.8_S_Sedan_(17-07-2017)_02.jpg" },
  "civic-fd6-2.jpg": { artist: "M.rJirapat", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2007-2008_Honda_Civic_(FD)_1.8_S_Sedan_(17-07-2017)_07.jpg" },
  "civic-fd6-3.jpg": { artist: "M.rJirapat", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2007-2008_Honda_Civic_(FD)_1.8_S_Sedan_(14-07-2017)_04.jpg" },
  "clio-1.jpg": { artist: "Harvey Bold", license: "CC BY 4.0", page: "https://commons.wikimedia.org/wiki/File:2020_Renault_Clio_Play_TCe_-_999cc_1.0_(100PS)_Petrol_-_Iron_Blue_-_05-2024,_Front.jpg" },
  "corolla-1.jpg": { artist: "User3204", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2019_Toyota_Corolla_Altis_(front).jpg" },
  "duster-1.jpg": { artist: "Vauxford", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2017_Dacia_Duster_Ambiance_DCi_4X2_1.5_Front.jpg" },
  "egea-1.jpg": { artist: "Jakub \"Flyz1\" Maciejewski", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Fiat_Tipo_-_ty%C5%82_(MSP16).jpg" },
  "egea-2.jpg": { artist: "Jakub \"Flyz1\" Maciejewski", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Fiat_Tipo_-_wn%C4%99trze_(MSP16).jpg" },
  "focus-1.jpg": { artist: "User3204", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2019_Ford_Focus_ST-Line_EcoBoost_(front).jpg" },
  "i20-1.jpg": { artist: "The Drivers Hub", license: "CC BY 3.0", page: "https://commons.wikimedia.org/wiki/File:2020_Hyundai_i20_1.5_Asta_(O)_Diesel_(India)_front_view.png" },
  "megane-1.jpg": { artist: "Alexander Migl", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Renault_Megane_IV_Sedan_1X7A5849.jpg" },
  "megane-2.jpg": { artist: "Alexander Migl", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Renault_Megane_IV_Sedan_1X7A5847.jpg" },
  "passat-1.jpg": { artist: "Acgskup", license: "CC BY 4.0", page: "https://commons.wikimedia.org/wiki/File:Volkswagen_Passat_(B8)_%E2%80%93_front_view_(2017).jpg" },
  "passat-2.jpg": { artist: "Acgskup", license: "CC BY 4.0", page: "https://commons.wikimedia.org/wiki/File:Volkswagen_Passat_(B8)_%E2%80%93_headlamp_and_grille_(close-up).jpg" },
  "polo-1.jpg": { artist: "Damian B Oh", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Volkswagen_Polo_VI_Flash_Red_(2).jpg" },
  "polo-2.jpg": { artist: "Damian B Oh", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Volkswagen_Polo_VI_Flash_Red_(10).jpg" },
  "polo-3.jpg": { artist: "Damian B Oh", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Volkswagen_Polo_VI_Flash_Red_(11).jpg" },
  "sahin-1.jpg": { artist: "Mr.choppers", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Tofa%C5%9F_%C5%9Eahin_Emin%C3%B6n%C3%BC_Belediyesi.jpg" },
  "sahin-2.jpg": { artist: "Mr.choppers", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Tofa%C5%9F_%C5%9Eahin_(late),_Fir%C3%BCza%C4%9Fa.jpg" },
  "togg-1.jpg": { artist: "Alexander Migl", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Togg_T10X_IAA_2025_DSC_1522.jpg" },
  "togg-2.jpg": { artist: "Alexander Migl", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Togg_T10X_IAA_2025_DSC_1522_(cropped).jpg" },
  "toros-1.jpg": { artist: "Mr.choppers", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Renault_12TSW_Toros_front.jpg" },
  "toros-2.jpg": { artist: "Mr.choppers", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Renault_12TSW_Toros_rear.jpg" },
};
