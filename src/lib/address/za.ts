/** South Africa address helpers + OpenStreetMap Nominatim mapping (free). */

export type ZaAddressSuggestion = {
  id: string;
  label: string;
  line1: string;
  suburb?: string | null;
  city: string;
  province: string;
  postalCode: string;
  country: "ZA";
};

type NominatimAddress = {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  residential?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state?: string;
  state_district?: string;
  region?: string;
  postcode?: string;
  country_code?: string;
  building?: string;
  amenity?: string;
  shop?: string;
  tourism?: string;
  place?: string;
};

type NominatimResult = {
  place_id: number;
  display_name: string;
  type?: string;
  class?: string;
  name?: string;
  address?: NominatimAddress;
};

const PROVINCE_ALIASES: Record<string, string> = {
  gauteng: "Gauteng",
  "western cape": "Western Cape",
  "eastern cape": "Eastern Cape",
  "northern cape": "Northern Cape",
  "kwazulu-natal": "KwaZulu-Natal",
  "kwaZulu-Natal": "KwaZulu-Natal",
  "free state": "Free State",
  limpopo: "Limpopo",
  mpumalanga: "Mpumalanga",
  "north west": "North West",
  "north-west": "North West",
};

export function normalizeZaProvince(value?: string | null) {
  if (!value) return "";
  const key = value.trim().toLowerCase();
  return PROVINCE_ALIASES[key] ?? value.trim();
}

function pickCity(address: NominatimAddress) {
  return (
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.city_district ||
    address.suburb ||
    address.county ||
    ""
  );
}

function pickLine1(result: NominatimResult, address: NominatimAddress) {
  const named =
    result.name ||
    address.building ||
    address.amenity ||
    address.tourism ||
    address.shop ||
    address.place ||
    "";
  const street =
    [address.house_number, address.road || address.pedestrian || address.residential]
      .filter(Boolean)
      .join(" ")
      .trim();

  // Prefer street address; fall back to complex/estate/building name.
  if (street && named && !street.toLowerCase().includes(named.toLowerCase())) {
    return `${named}, ${street}`;
  }
  if (street) return street;
  if (named) return named;

  // Last resort: first segment of display name before city/province noise.
  return result.display_name.split(",").slice(0, 2).join(",").trim();
}

export function mapNominatimToZa(result: NominatimResult): ZaAddressSuggestion | null {
  const address = result.address;
  if (!address) return null;
  if (address.country_code && address.country_code.toLowerCase() !== "za") return null;

  const city = pickCity(address);
  const province = normalizeZaProvince(address.state || address.state_district || address.region);
  const postalCode = (address.postcode || "").trim();
  const line1 = pickLine1(result, address);

  if (!line1 || !city) return null;

  return {
    id: String(result.place_id),
    label: result.display_name,
    line1,
    suburb: address.suburb || address.neighbourhood || null,
    city,
    province: province || "South Africa",
    postalCode,
    country: "ZA",
  };
}

export async function searchZaAddresses(query: string): Promise<ZaAddressSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("namedetails", "1");
  url.searchParams.set("extratags", "1");
  url.searchParams.set("countrycodes", "za");
  url.searchParams.set("limit", "8");

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "Accept-Language": "en-ZA,en;q=0.9",
      // Nominatim requires a valid identifying User-Agent.
      "User-Agent": "BluStore/1.0 (ZA checkout address lookup; https://blu.local)",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`Address lookup failed (${res.status})`);
  }

  const data = (await res.json()) as NominatimResult[];
  const mapped = data
    .map(mapNominatimToZa)
    .filter((item): item is ZaAddressSuggestion => Boolean(item));

  // De-dupe by label
  const seen = new Set<string>();
  return mapped.filter((item) => {
    const key = item.label.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
