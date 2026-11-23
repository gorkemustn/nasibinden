class Customer {
  constructor(firstName, lastName, age) {
    this.firstName = firstName;
    this.lastName = lastName;
    this.age = age;
  }

  fullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  isAdult() {
    return this.age >= 18;
  }
}

const estateOffice = {
  name: "Belek Emlak",
  phone: "0242 123 45 67",
  city: "Antalya",
  address: "Belek Mh. Atatürk Cd. No: 12 Serik / Antalya",
  memberSince: 2014,
  contactInfo() {
    return `${this.name} - ${this.city} - Tel: ${this.phone}`;
  },
};

const favorites = new Set(readStorage("favorites", []));

const toggleFavorite = (estateNo) => {
  const added = !favorites.has(estateNo);
  if (added) {
    favorites.add(estateNo);
  } else {
    favorites.delete(estateNo);
  }
  writeStorage("favorites", [...favorites]);
  return added;
};

const getInitials = (fullName) => {
  const [firstName = "", lastName = ""] = fullName.split(" ");
  const [firstLetter = ""] = firstName;
  const [lastLetter = ""] = lastName;
  return `${firstLetter}${lastLetter}`.toLocaleUpperCase("tr-TR");
};

const welcome = () => {
  writeOutput("Emlak Otomasyon Sistemine Hoş Geldiniz.");
  writeOutput(estateOffice.contactInfo());
};

welcome();
