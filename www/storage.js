const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch (error) {
    console.warn(`"${key}" okunamadı: ${error.message}`);
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`"${key}" kaydedilemedi: ${error.message}`);
  }
};

const RECENT_LIMIT = 8;

let recentlyViewed = readStorage("recentlyViewed", []);
const viewCounts = new Map(Object.entries(readStorage("viewCounts", {})));

function addToRecentlyViewed(kind, no) {
  const others = recentlyViewed.filter((item) => !(item.kind === kind && item.no === no));
  recentlyViewed = [{ kind, no }, ...others].slice(0, RECENT_LIMIT);
  writeStorage("recentlyViewed", recentlyViewed);
}

function clearRecentlyViewed() {
  recentlyViewed = [];
  writeStorage("recentlyViewed", recentlyViewed);
}

function increaseViewCount(kind, no) {
  const key = `${kind}-${no}`;
  viewCounts.set(key, (viewCounts.get(key) || 0) + 1);
  writeStorage("viewCounts", Object.fromEntries(viewCounts));
}

const getListingStats = (kind, no) => {
  const baseViews = 150 + (no % 1000) * 3;
  const baseFavorites = 5 + (no % 47);
  const ownFavorite = kind === "estate" && favorites.has(no) ? 1 : 0;
  return {
    views: baseViews + (viewCounts.get(`${kind}-${no}`) || 0),
    favoriteCount: baseFavorites + ownFavorite,
  };
};
