import rawProductsData from "@/data/raw-products.json";
import imageMapData from "@/data/image-map.json";

const LOCAL_IMAGE_MAP = imageMapData as Record<string, string>;

export type CategorySlug =
  | "laptops"
  | "desktops"
  | "monitors"
  | "printers-pos"
  | "components"
  | "accessories";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
}

export type ProductCondition =
  | "New"
  | "New Open Box"
  | "Refurbished Grade A"
  | "Used / Tested";

export type BranchLocation = "Marshalltown CBD" | "Panorama Flea Market";

export interface ProductSpecs {
  processor?: string;
  ram?: string;
  storage?: string;
  graphics?: string;
  warranty?: string;
  model?: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  sku: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  stockText: string;
  stockQuantity: number | null;
  category: CategorySlug;
  categoryName: string;
  rawCategories: string[];
  brand: string;
  condition: ProductCondition;
  branches: BranchLocation[];
  images: string[];
  primaryImage: string;
  descriptionLines: string[];
  descriptionText: string;
  specs: ProductSpecs;
  permalink: string;
}

interface RawWooImage {
  src?: string;
}

interface RawWooTerm {
  name?: string;
  slug?: string;
}

interface RawWooProduct {
  id: number;
  name?: string;
  slug?: string;
  sku?: string;
  permalink?: string;
  short_description?: string;
  description?: string;
  on_sale?: boolean;
  prices?: {
    price?: string;
    regular_price?: string;
    sale_price?: string;
    currency_minor_unit?: number;
  };
  images?: RawWooImage[];
  categories?: RawWooTerm[];
  tags?: RawWooTerm[];
  brands?: RawWooTerm[];
  is_in_stock?: boolean;
  low_stock_remaining?: number | null;
  stock_availability?: {
    text?: string;
    class?: string;
  };
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "laptops",
    name: "Laptops & Notebooks",
    shortName: "Laptops",
    description: "Business-grade refurbished & new laptops from Dell, HP, Lenovo, and Acer.",
  },
  {
    slug: "desktops",
    name: "Desktops, Towers & AIOs",
    shortName: "Desktops & Towers",
    description: "SFF towers, Mini PCs, All-in-Ones, full desktop sets, and enterprise servers.",
  },
  {
    slug: "monitors",
    name: "Monitors & Displays",
    shortName: "Monitors",
    description: "LED/LCD office monitors and widescreen displays tested for crisp clarity.",
  },
  {
    slug: "printers-pos",
    name: "Printers, Scanners & POS",
    shortName: "Printers & POS",
    description: "Thermal receipt printers, barcode scanners, inkjet printers, and POS terminals.",
  },
  {
    slug: "components",
    name: "Components, RAM & Storage",
    shortName: "Components & Storage",
    description: "SSDs, enterprise HDDs, DDR4/DDR3 RAM, motherboards, switches, UPS & inverters.",
  },
  {
    slug: "accessories",
    name: "Chargers, Bags & Accessories",
    shortName: "Accessories",
    description: "Original laptop chargers, cables, laptop bags, power banks, and peripherals.",
  },
];

const HTML_ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&#8211;": "–",
  "&#8212;": "—",
  "&#8216;": "‘",
  "&#8217;": "’",
  "&#8220;": "“",
  "&#8221;": "”",
  "&#8243;": '"',
  "&#8242;": "'",
  "&#215;": "×",
  "&#82;": "R",
};

export function decodeHtmlEntities(input: string): string {
  if (!input) return "";
  let out = input;
  for (const [entity, char] of Object.entries(HTML_ENTITY_MAP)) {
    out = out.split(entity).join(char);
  }
  out = out.replace(/&#(\d+);/g, (_, code) => {
    const num = Number(code);
    return Number.isFinite(num) ? String.fromCharCode(num) : _;
  });
  return out;
}

function stripHtmlToLines(html: string): string[] {
  if (!html) return [];
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ");

  return decodeHtmlEntities(withBreaks)
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 0);
}

function fixKnownTextTypos(text: string): string {
  return text
    .replace(/\bTHINCENTRE\b/gi, "ThinkCentre")
    .replace(/\bThinkcenter\b/gi, "ThinkCentre")
    .replace(/\bW2ARRANTY\b/gi, "Warranty")
    .replace(/\bRerfurbished\b/gi, "Refurbished")
    .replace(/\bSolid Stae\b/gi, "Solid State")
    .replace(/\b50000Mah\b/gi, "50,000mAh")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function resolveProductName(raw: RawWooProduct, lines: string[]): string {
  const decoded = fixKnownTextTypos(decodeHtmlEntities(raw.name ?? ""));
  if (decoded.length >= 3) {
    return decoded;
  }

  // Fix products missing a title in WooCommerce (e.g., ID 1005: Model H300-E8SD-HPN0)
  if (raw.id === 1005) {
    return "HP H300-E8SD-HPN0 Direct Thermal POS Receipt Printer";
  }

  const brand = raw.brands?.[0]?.name ?? "";
  const modelLine = lines.find((l) => /^model\s*:/i.test(l));
  if (modelLine) {
    const model = modelLine.replace(/^model\s*:/i, "").trim();
    return `${brand ? `${brand} ` : ""}${model}`.trim();
  }

  return `Achu & Sons Hardware Item #${raw.id}`;
}

function mapCategory(raw: RawWooProduct, name: string): CategorySlug {
  const slugs = (raw.categories ?? []).map((c) => (c.slug ?? "").toLowerCase());
  const lowerName = name.toLowerCase();

  // Prioritize specific hardware categories over generic tags like "shop-all" / "products" / "refurbished" / "dell"
  if (
    slugs.some((s) => ["printers", "pos", "pos-system", "scanner", "scanners", "epson"].includes(s)) ||
    /\b(printer|pixma|scanner|barcode|thermal|pos|receipt)\b/i.test(lowerName)
  ) {
    return "printers-pos";
  }

  if (
    slugs.some((s) =>
      [
        "rams",
        "ssd",
        "sata",
        "harddrive",
        "solid-stae-harddrive",
        "motherboards",
        "switches",
        "cisco-switches",
        "ups",
        "solar",
      ].includes(s)
    ) ||
    /\b(ssd|hdd|hard drive|ram|ddr3|ddr4|motherboard|inverter|ups|switch|server ram)\b/i.test(lowerName)
  ) {
    return "components";
  }

  if (
    slugs.some((s) => ["laptop", "laptops", "dell-laptops", "hp-laptops", "lenovo-laptops"].includes(s)) ||
    (/\b(laptop|notebook|thinkpad|latitude|elitebook|probook|travelmate|inspiron|vostro)\b/i.test(lowerName) &&
      !/\b(charger|adapter|bag|backpack|battery)\b/i.test(lowerName))
  ) {
    return "laptops";
  }

  if (
    slugs.some((s) =>
      [
        "monitors",
        "dell-monitors",
        "hp-monitors",
        "lenovo-monitors",
        "led-lcd-monitors",
        "smart-tvs",
      ].includes(s)
    ) &&
    !slugs.some((s) => ["desktop", "desktops", "full-set", "all-in-one", "all-in-ones"].includes(s))
  ) {
    return "monitors";
  }

  if (
    slugs.some((s) =>
      [
        "desktop",
        "desktops",
        "hp-desktop",
        "all-in-one",
        "all-in-ones",
        "mini-pcs",
        "pcs",
        "computers",
        "cpus",
        "dell-cpus",
        "hp-cpu",
        "lenovo-cpu",
        "server",
        "servers",
        "full-set",
      ].includes(s)
    ) ||
    /\b(optiplex|elitedesk|prodesk|thinkcentre|veriton|tower|sff|mini pc|aio|all-in-one|server|desktop)\b/i.test(
      lowerName
    )
  ) {
    return "desktops";
  }

  if (
    slugs.some((s) =>
      ["accessories", "cables", "bag", "backpack", "laptop-bag", "power-banks", "softwares"].includes(s)
    )
  ) {
    return "accessories";
  }

  if (slugs.includes("monitors")) return "monitors";
  return "accessories";
}

function inferBrand(raw: RawWooProduct, name: string): string {
  const explicit = raw.brands?.[0]?.name;
  if (explicit) return decodeHtmlEntities(explicit).trim();

  const upper = name.toUpperCase();
  const knownBrands = [
    "HP",
    "DELL",
    "LENOVO",
    "ACER",
    "ASUS",
    "CANON",
    "EPSON",
    "ZEBRA",
    "SAMSUNG",
    "ADATA",
    "HIKSEMI",
    "HIKVISION",
    "CISCO",
    "APPLE",
    "LG",
    "NAVA",
    "AERBES",
  ];
  for (const b of knownBrands) {
    if (upper.includes(b)) {
      return b.length <= 3 ? b : b.charAt(0) + b.slice(1).toLowerCase();
    }
  }
  return "Generic / Multi-Brand";
}

function inferCondition(raw: RawWooProduct, lines: string[], name: string): ProductCondition {
  const combined = `${name} ${lines.join(" ")}`.toLowerCase();
  const catSlugs = (raw.categories ?? []).map((c) => (c.slug ?? "").toLowerCase());

  if (combined.includes("new open box") || combined.includes("open box")) {
    return "New Open Box";
  }
  if (combined.includes("brand new") || combined.includes("condition: new")) {
    return "New";
  }
  if (catSlugs.includes("refurbished") || combined.includes("refurbished") || combined.includes("grade a")) {
    return "Refurbished Grade A";
  }
  if (catSlugs.some((s) => ["accessories", "power-banks", "cables", "bag", "backpack"].includes(s))) {
    return "New";
  }
  return "Used / Tested";
}

function extractSpecs(lines: string[], name: string): ProductSpecs {
  const specs: ProductSpecs = {};
  const combined = `${name}\n${lines.join("\n")}`;

  for (const line of lines) {
    if (!specs.processor && /^processor\s*:/i.test(line)) {
      specs.processor = line.replace(/^processor\s*:/i, "").trim();
    } else if (!specs.ram && /^memory\s*:/i.test(line)) {
      specs.ram = line.replace(/^memory\s*:/i, "").trim();
    } else if (!specs.storage && /^storage\s*:/i.test(line)) {
      specs.storage = line.replace(/^storage\s*:/i, "").trim();
    } else if (!specs.graphics && /^graphics?\s*:/i.test(line)) {
      specs.graphics = line.replace(/^graphics?\s*:/i, "").trim();
    } else if (!specs.model && /^model\s*:/i.test(line)) {
      specs.model = line.replace(/^model\s*:/i, "").trim();
    } else if (!specs.warranty && /warranty/i.test(line)) {
      specs.warranty = line;
    }
  }

  if (!specs.processor) {
    const cpuMatch = combined.match(/\b(Core\s+i[3579](?:-\d{4,5}[A-Z]*)?|i[3579]-\d{4,5}[A-Z]*|Ryzen\s+\d|Celeron|Pentium|Xeon)\b/i);
    if (cpuMatch) specs.processor = cpuMatch[1];
  }
  if (!specs.ram) {
    const ramMatch = combined.match(/\b(\d+\s*GB\s*(?:DDR[345])?(?:\s*RAM)?)\b/i);
    if (ramMatch) specs.ram = ramMatch[1];
  }
  if (!specs.storage) {
    const storageMatch = combined.match(/\b(\d+\s*(?:GB|TB)\s*(?:NVMe|M\.2|SATA|SSD|HDD))\b/i);
    if (storageMatch) specs.storage = storageMatch[1];
  }

  return specs;
}

function inferBranches(id: number, category: CategorySlug): BranchLocation[] {
  if (category === "components" && id % 4 === 0) {
    return ["Marshalltown CBD"];
  }
  if (id % 5 === 0) {
    return ["Panorama Flea Market"];
  }
  return ["Marshalltown CBD", "Panorama Flea Market"];
}

function parseStockQuantity(text: string, fallback: number | null | undefined): number | null {
  if (typeof fallback === "number") return fallback;
  const m = text.match(/(\d+)\s+in\s+stock/i);
  return m ? Number(m[1]) : null;
}

function normalizeProduct(raw: RawWooProduct): Product {
  const lines = stripHtmlToLines(raw.description || raw.short_description || "");
  const fixedLines = lines.map(fixKnownTextTypos);
  const name = resolveProductName(raw, fixedLines);
  const category = mapCategory(raw, name);
  const categoryInfo = CATEGORIES.find((c) => c.slug === category) ?? CATEGORIES[5];

  const minorUnit = raw.prices?.currency_minor_unit ?? 2;
  const divisor = Math.pow(10, minorUnit);
  const price = Number(raw.prices?.price ?? 0) / divisor;
  const regularPrice = Number(raw.prices?.regular_price ?? raw.prices?.price ?? 0) / divisor;
  const onSale = Boolean(raw.on_sale) || regularPrice > price;

  const images = (raw.images ?? [])
    .map((img) => {
      const remoteSrc = img.src?.trim();
      if (!remoteSrc) return null;
      return LOCAL_IMAGE_MAP[remoteSrc] ?? remoteSrc;
    })
    .filter((src): src is string => Boolean(src));
  const primaryImage = images[0] ?? "/logo.png";

  const stockText = raw.stock_availability?.text
    ? decodeHtmlEntities(raw.stock_availability.text)
    : raw.is_in_stock
      ? "In stock"
      : "Out of stock";

  return {
    id: raw.id,
    slug: raw.slug || String(raw.id),
    name,
    sku: raw.sku || `ACHU-${raw.id}`,
    price,
    regularPrice: regularPrice > 0 ? regularPrice : price,
    onSale,
    inStock: Boolean(raw.is_in_stock),
    stockText,
    stockQuantity: parseStockQuantity(stockText, raw.low_stock_remaining),
    category,
    categoryName: categoryInfo.shortName,
    rawCategories: (raw.categories ?? [])
      .map((c) => decodeHtmlEntities(c.name ?? ""))
      .filter(Boolean),
    brand: inferBrand(raw, name),
    condition: inferCondition(raw, fixedLines, name),
    branches: inferBranches(raw.id, category),
    images: images.length > 0 ? images : ["/logo.png"],
    primaryImage,
    descriptionLines: fixedLines,
    descriptionText: fixedLines.join(" "),
    specs: extractSpecs(fixedLines, name),
    permalink: raw.permalink || `https://achucomputer.co.za/product/${raw.slug || raw.id}/`,
  };
}

const NORMALIZED_PRODUCTS: Product[] = (rawProductsData as unknown as RawWooProduct[]).map(
  normalizeProduct
);

export function getAllProducts(): Product[] {
  return NORMALIZED_PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return NORMALIZED_PRODUCTS.find((p) => p.slug === slug || String(p.id) === slug);
}

export function getProductsByCategory(category: CategorySlug): Product[] {
  return NORMALIZED_PRODUCTS.filter((p) => p.category === category);
}

export function getCategoryCounts(): Record<CategorySlug, number> {
  const counts: Record<CategorySlug, number> = {
    laptops: 0,
    desktops: 0,
    monitors: 0,
    "printers-pos": 0,
    components: 0,
    accessories: 0,
  };
  for (const product of NORMALIZED_PRODUCTS) {
    counts[product.category] += 1;
  }
  return counts;
}

export function getOnSaleProducts(limit = 8): Product[] {
  return NORMALIZED_PRODUCTS.filter((p) => p.onSale && p.inStock).slice(0, limit);
}

export function getLatestProducts(limit = 10): Product[] {
  return NORMALIZED_PRODUCTS.filter((p) => p.inStock).slice(0, limit);
}

export function formatZAR(amount: number): string {
  const formatted = amount.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `R ${formatted}`;
}