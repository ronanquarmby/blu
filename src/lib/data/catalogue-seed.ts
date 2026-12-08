import type { CategoryMeta, Product } from "@/lib/types/product";

/**
 * Seed / fallback catalogue. Storefront reads from Postgres;
 * `prisma/seed.ts` copies this into the database.
 */
export const products: Product[] = [
  {
    id: "blu-4in1-4l",
    slug: "blu-4-in-1-4l",
    sku: "BLU-WS-4IN1-4L",
    name: "Blu 4-in-1 — 4L",
    shortName: "4-in-1 4L",
    category: "water-systems",
    family: "Under-Sink Water Systems",
    description:
      "A compact under-sink water system delivering boiling, ice-cold, sparkling and ambient filtered water through a compatible countertop faucet.",
    shortDescription: "Boiling, ice-cold, sparkling and ambient water from one under-sink system.",
    priceMinor: 2699900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "boiling", label: "Boiling water" },
      { id: "cold", label: "Ice-cold water" },
      { id: "sparkling", label: "Sparkling water" },
      { id: "ambient", label: "Ambient filtered water" },
      { id: "undersink", label: "Compact under-sink installation" },
      { id: "faucet", label: "Compatible with Blu Smart Tap" },
    ],
    specs: [
      { label: "Capacity", value: "4L", pending: false },
      { label: "Installation", value: "Under-sink", pending: false },
      { label: "Functions", value: "Boiling, ice-cold, sparkling, ambient", pending: false },
      { label: "Dimensions", value: "To be confirmed", pending: true },
      { label: "Energy", value: "To be confirmed", pending: true },
    ],
    media: {
      primary: "water-4in1-primary",
      gallery: ["water-4in1-primary", "water-4in1-rear", "faucet-primary", "faucet-controls"],
      lifestyle: "water-lifestyle-kitchen",
      detail: ["water-4in1-rear"],
    },
    compatibleAddons: [
      { productId: "blu-smart-faucet", defaultSelected: false },
      { productId: "blu-filter-100g", defaultSelected: false },
      { productId: "blu-filter-600g", defaultSelected: false },
    ],
    relatedProductIds: [
      "blu-water-chiller",
      "blu-smart-faucet",
      "blu-filter-100g",
      "blu-filter-600g",
    ],
    seo: {
      title: "Blu 4-in-1 4L Under-Sink Water System",
      description:
        "Boiling, ice-cold, sparkling and ambient water from Blu’s 4L under-sink system. Better Living. By Blu.",
    },
    benefits: [
      "Four water styles from one discreet under-sink system",
      "Keeps the countertop calm while elevating everyday rituals",
      "Pairs with the optional Blu Smart Tap",
    ],
    howItWorks: [
      "The compact unit installs under the sink and connects to a compatible tap.",
      "Select boiling, ice-cold, sparkling or ambient filtered water as needed.",
      "Optional Smart Tap controls make everyday use intuitive.",
    ],
    installation: [
      "Professional plumbing installation is recommended.",
      "Confirm under-sink clearance and water supply before ordering.",
      "Full installation guidance will be supplied with final product documentation.",
    ],
    faq: [
      {
        question: "Is the Smart Tap included?",
        answer:
          "No. The Blu Smart Tap is an optional add-on for the 4-in-1 and can be added on this product page.",
      },
      {
        question: "Can I add an RO filter?",
        answer:
          "Yes. You can add a Blu 100G or 600G RO filter when configuring your system. Filters include starter cartridges; replacement cartridges are sold separately.",
      },
      {
        question: "What water functions are included?",
        answer: "Boiling, ice-cold, sparkling and ambient filtered water.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote:
      "Warranty terms will be published once finalised. Do not rely on placeholder copy for claims.",
    capabilities: {
      boiling: true,
      cold: true,
      sparkling: true,
      ambient: true,
      capacityLitres: 4,
    },
  },
  {
    id: "blu-water-chiller",
    slug: "blu-water-chiller",
    sku: "BLU-WS-CHILLER",
    name: "Blu Water Chiller",
    shortName: "Water Chiller",
    category: "water-systems",
    family: "Under-Sink Water Systems",
    description:
      "A dedicated Blu water chiller for consistently ice-cold filtered water — the perfect companion to a modern kitchen hydration setup.",
    shortDescription: "Dedicated ice-cold filtered water for everyday refreshment.",
    priceMinor: 1499900,
    currency: "ZAR",
    availability: "coming-soon",
    features: [
      { id: "cold", label: "Ice-cold filtered water" },
      { id: "undersink", label: "Compact under-sink installation" },
      { id: "quiet", label: "Quiet everyday operation" },
    ],
    specs: [
      { label: "Installation", value: "Under-sink", pending: false },
      { label: "Functions", value: "Ice-cold filtered water", pending: false },
      { label: "Dimensions", value: "To be confirmed", pending: true },
      { label: "Energy", value: "To be confirmed", pending: true },
    ],
    media: {
      primary: "water-chiller-primary",
      gallery: ["water-chiller-primary"],
      lifestyle: "water-lifestyle-kitchen",
      detail: [],
    },
    compatibleAddons: [
      { productId: "blu-filter-100g", defaultSelected: false },
      { productId: "blu-filter-600g", defaultSelected: false },
    ],
    relatedProductIds: ["blu-4in1-4l", "blu-filter-100g", "blu-filter-600g"],
    seo: {
      title: "Blu Water Chiller",
      description:
        "Dedicated ice-cold filtered water from Blu. Product photography coming soon. Better Living. By Blu.",
    },
    benefits: [
      "Dedicated chilling for everyday refreshment",
      "Designed to sit calmly under the sink",
      "Pairs with an optional Blu RO filter (100G or 600G)",
    ],
    howItWorks: [
      "Install the chiller under the sink with your water supply.",
      "Dispense ice-cold filtered water on demand.",
      "Optionally add a Blu RO filter system for deeper purification.",
    ],
    installation: [
      "Professional plumbing installation is recommended.",
      "Confirm under-sink clearance and water supply before ordering.",
      "Full installation guidance will be supplied with final product documentation.",
    ],
    faq: [
      {
        question: "When will the Water Chiller be available?",
        answer:
          "It is listed as coming soon. Final photography, pricing confirmation and shipping timelines will be published before orders open.",
      },
      {
        question: "Does it include boiling or sparkling water?",
        answer: "No. The Water Chiller focuses on ice-cold filtered water. Choose the Blu 4-in-1 for boiling, sparkling and ambient as well.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
    capabilities: {
      boiling: false,
      cold: true,
      sparkling: false,
      ambient: false,
      capacityLitres: null,
    },
  },
  {
    id: "blu-2in1",
    slug: "blu-2-in-1",
    sku: "BLU-WS-2IN1",
    name: "Blu 2-in-1",
    shortName: "2-in-1",
    category: "water-systems",
    family: "Under-Sink Water Systems",
    description:
      "An under-sink Blu system for sparkling and ice-cold water. Photography, pricing and the rest of the specification will be confirmed.",
    shortDescription: "Sparkling and ice-cold water from one under-sink system.",
    priceMinor: 0,
    currency: "ZAR",
    availability: "coming-soon",
    features: [
      { id: "cold", label: "Ice-cold water" },
      { id: "sparkling", label: "Sparkling water" },
      { id: "undersink", label: "Under-sink installation" },
    ],
    specs: [
      { label: "Installation", value: "Under-sink", pending: false },
      { label: "Functions", value: "Sparkling, ice-cold", pending: false },
      { label: "Dimensions", value: "To be confirmed", pending: true },
    ],
    media: {
      primary: "",
      gallery: [],
      detail: [],
    },
    compatibleAddons: [
      { productId: "blu-smart-faucet", defaultSelected: false },
      { productId: "blu-filter-100g", defaultSelected: false },
      { productId: "blu-filter-600g", defaultSelected: false },
    ],
    relatedProductIds: ["blu-4in1-4l", "blu-water-chiller", "blu-smart-faucet"],
    seo: {
      title: "Blu 2-in-1 Under-Sink Water System",
      description:
        "Sparkling and ice-cold water from Blu’s 2-in-1 under-sink system. Details to be confirmed. Better Living. By Blu.",
    },
    benefits: ["Sparkling and ice-cold water from one under-sink system"],
    howItWorks: [
      "The system installs under the sink.",
      "It dispenses sparkling and ice-cold water. Further details will be confirmed.",
    ],
    installation: ["Professional plumbing installation is recommended."],
    faq: [
      {
        question: "What does the Blu 2-in-1 dispense?",
        answer: "Sparkling and ice-cold water. The rest of the specification will be confirmed.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
    capabilities: {
      boiling: false,
      cold: true,
      sparkling: true,
      ambient: false,
      capacityLitres: null,
    },
  },
  {
    id: "blu-smart-faucet",
    slug: "blu-smart-tap",
    sku: "BLU-TAP-SMART",
    name: "Blu Smart Tap",
    shortName: "Smart Tap",
    category: "taps",
    family: "Taps",
    description:
      "The Blu Smart Tap is the fully digital countertop tap for the Blu 4-in-1 under-sink water system. It dispenses hot, cold, sparkling, and ambient water, and you set the exact temperature for each. It can replace an existing kitchen tap.",
    shortDescription:
      "Fully digital tap for the Blu 4-in-1, with hot, cold, sparkling, and ambient water.",
    priceMinor: 499900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "waters", label: "Hot, cold, sparkling, and ambient water" },
      { id: "temp", label: "Set the exact temperature for each" },
      { id: "digital", label: "Fully digital controls" },
      { id: "compat", label: "For the Blu 4-in-1 only" },
    ],
    specs: [
      { label: "Type", value: "Countertop smart tap", pending: false },
      { label: "Compatibility", value: "Blu 4-in-1 under-sink water system only", pending: false },
      { label: "Finish", value: "Black or Stainless Steel", pending: false },
      { label: "Control panel", value: "Fully digital", pending: false },
      { label: "Water", value: "Hot, cold, sparkling, and ambient", pending: false },
    ],
    media: {
      primary: "faucet-primary",
      gallery: ["faucet-primary", "faucet-controls", "water-4in1-primary"],
      detail: ["faucet-controls"],
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-4in1-4l"],
    seo: {
      title: "Blu Smart Tap",
      description:
        "Fully digital Blu Smart Tap for the 4-in-1. Hot, cold, sparkling and ambient water, with temperatures you set.",
    },
    benefits: [
      "Only used with the Blu 4-in-1 under-sink water system",
      "Hot, cold, sparkling, and ambient water from one tap",
      "Fully digital, so you set the exact temperature for each",
      "Can replace the kitchen tap already on your sink",
    ],
    howItWorks: [
      "The Smart Tap is installed with the Blu 4-in-1 under the sink and can replace an existing kitchen tap.",
      "From the tap, choose hot, cold, sparkling, or ambient water.",
      "Set the exact temperature for each. The controls are fully digital.",
    ],
    faq: [
      {
        question: "Which system does the Smart Tap work with?",
        answer:
          "The Blu 4-in-1 under-sink water system only. It can replace an existing kitchen tap when it is installed with that system. It is optional and priced separately.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
  },
  {
    id: "blu-dehumidifier-20l",
    slug: "blu-20l-dehumidifier",
    sku: "BLU-DH-20L",
    name: "Blu 20L Dehumidifier",
    shortName: "20L",
    category: "dehumidifiers",
    family: "Dehumidifiers",
    description:
      "A thoughtfully designed dehumidifier for everyday moisture control in living spaces, bedrooms and smaller rooms.",
    shortDescription: "Everyday moisture control for comfortable living spaces.",
    priceMinor: 999900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "capacity", label: "20L capacity class" },
      { id: "comfort", label: "Supports a drier, fresher home" },
      { id: "design", label: "Calm, contemporary design" },
    ],
    specs: [
      { label: "Capacity", value: "20L", pending: false },
      { label: "Use", value: "Living spaces / smaller rooms", pending: false },
      { label: "Noise", value: "To be confirmed", pending: true },
      { label: "Dimensions", value: "To be confirmed", pending: true },
    ],
    media: {
      primary: "dehumidifier-20l",
      gallery: ["dehumidifier-20l"],
      lifestyle: "dehumidifier-lifestyle",
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-dehumidifier-50l"],
    seo: {
      title: "Blu 20L Dehumidifier",
      description:
        "Everyday moisture control with the Blu 20L dehumidifier. Better Living. By Blu.",
    },
    benefits: [
      "Helps manage everyday humidity for more comfortable rooms",
      "A quieter visual presence designed for modern homes",
      "Part of Blu’s thoughtful home-comfort range",
    ],
    howItWorks: [
      "Place the unit where moisture is most noticeable.",
      "Run as needed to support a drier, fresher environment.",
      "Empty or drain according to the final product guidance.",
    ],
    faq: [
      {
        question: "Is 20L enough for my home?",
        answer:
          "It depends on room size and moisture load. The 50L model suits larger or more demanding spaces. Final sizing guidance will follow with confirmed specifications.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
  },
  {
    id: "blu-dehumidifier-50l",
    slug: "blu-50l-dehumidifier",
    sku: "BLU-DH-50L",
    name: "Blu 50L Dehumidifier",
    shortName: "50L",
    category: "dehumidifiers",
    family: "Dehumidifiers",
    description:
      "Higher-capacity dehumidification for larger spaces or environments with more demanding moisture-control needs.",
    shortDescription: "Higher-capacity moisture control for larger spaces.",
    priceMinor: 1499900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "capacity", label: "50L capacity class" },
      { id: "spaces", label: "Suited to larger spaces" },
      { id: "comfort", label: "Supports a drier, fresher home" },
    ],
    specs: [
      { label: "Capacity", value: "50L", pending: false },
      { label: "Use", value: "Larger / more demanding spaces", pending: false },
      { label: "Noise", value: "To be confirmed", pending: true },
      { label: "Dimensions", value: "To be confirmed", pending: true },
    ],
    media: {
      primary: "dehumidifier-50l",
      gallery: ["dehumidifier-50l"],
      lifestyle: "dehumidifier-lifestyle",
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-dehumidifier-20l"],
    seo: {
      title: "Blu 50L Dehumidifier",
      description:
        "Higher-capacity moisture control with the Blu 50L dehumidifier. Better Living. By Blu.",
    },
    benefits: [
      "Designed for more substantial humidity management",
      "Supports comfort in larger or more demanding environments",
      "Part of Blu’s thoughtful home-comfort range",
    ],
    howItWorks: [
      "Position the dehumidifier where excess moisture is most noticeable.",
      "Higher capacity supports spaces with greater moisture-control needs.",
      "Final operating guidance will ship with product documentation.",
    ],
    faq: [
      {
        question: "Is the 50L always better than the 20L?",
        answer:
          "Not necessarily. Choose based on your environment and moisture load. Detailed sizing guidance will follow with confirmed specifications.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
  },
  {
    id: "blu-filter-100g",
    slug: "blu-ro-100g",
    sku: "BLU-RO-100G",
    name: "Blu RO Filter — 100G",
    shortName: "100G Filter",
    category: "filters",
    family: "RO Water Filters",
    description:
      "A compact reverse-osmosis water purifier with smart filter-life indicators for PPC and RO stages — designed for everyday under-sink purification. Includes starter cartridges.",
    shortDescription: "Compact 100G RO purifier with starter cartridges included.",
    priceMinor: 899900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "ro", label: "Reverse osmosis purification" },
      { id: "compact", label: "Space-saving under-sink form" },
      { id: "indicators", label: "LED filter-status display" },
    ],
    specs: [
      { label: "Capacity", value: "100G", pending: false },
      { label: "Stages", value: "Multi-stage RO", pending: false },
      { label: "Cartridges", value: "PPC, RO (and compatible T33 where specified)", pending: false },
    ],
    media: {
      primary: "filter-100g-primary",
      gallery: ["filter-100g-primary", "filter-100g-display"],
      detail: ["filter-100g-display"],
    },
    compatibleAddons: [],
    relatedProductIds: [
      "blu-filter-600g",
      "blu-4in1-4l",
      "blu-water-chiller",
      "blu-cartridge-ppc",
      "blu-cartridge-ro",
      "blu-cartridge-t33",
    ],
    seo: {
      title: "Blu RO Filter 100G",
      description: "Compact 100G reverse-osmosis water purifier by Blu. Better Living. By Blu.",
    },
    benefits: [
      "Cleaner everyday drinking water from a compact unit",
      "Clear LED indicators for key filter stages",
      "Compatible with Blu replacement cartridges",
    ],
    howItWorks: [
      "Install under the sink with the included fittings where supplied.",
      "Monitor PPC and RO status from the front display.",
      "Replace cartridges on schedule based on local water quality and usage.",
    ],
    faq: [
      {
        question: "Which cartridges does the 100G use?",
        answer: "It uses multi-stage filtration including PPC and RO, with T33 available as a taste-stage option where fitted.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
  },
  {
    id: "blu-filter-600g",
    slug: "blu-ro-600g",
    sku: "BLU-RO-600G",
    name: "Blu RO Filter — 600G",
    shortName: "600G Filter",
    category: "filters",
    family: "RO Water Filters",
    description:
      "A higher-capacity 600G reverse-osmosis water purifier with PPC, RO and T33 cartridge stages, smart indicators, and a complete installation kit. Starter cartridges included.",
    shortDescription: "High-capacity 600G RO purifier with starter cartridges included.",
    priceMinor: 1299900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "capacity", label: "600G high-output purification" },
      { id: "stages", label: "PPC, RO and T33 cartridge stages" },
      { id: "kit", label: "Installation kit included" },
    ],
    specs: [
      { label: "Capacity", value: "600G / ~1.56 L/min", pending: false },
      { label: "Power", value: "65W · 220V~ / 60Hz", pending: false },
      { label: "Pressure", value: "0.4–0.8 MPa", pending: false },
      { label: "Operating temperature", value: "5–35°C", pending: false },
      { label: "Model", value: "RO-600G", pending: false },
    ],
    media: {
      primary: "filter-600g-primary",
      gallery: [
        "filter-600g-primary",
        "filter-600g-display",
        "filter-600g-kit",
        "filter-600g-internals",
      ],
      detail: ["filter-600g-ports", "filter-600g-internals"],
    },
    compatibleAddons: [],
    relatedProductIds: [
      "blu-filter-100g",
      "blu-4in1-4l",
      "blu-water-chiller",
      "blu-cartridge-ppc",
      "blu-cartridge-ro",
      "blu-cartridge-t33",
    ],
    seo: {
      title: "Blu RO Filter 600G",
      description:
        "High-capacity 600G reverse-osmosis water purifier with PPC, RO and T33 cartridges. Better Living. By Blu.",
    },
    benefits: [
      "Higher daily output for busy homes",
      "Three clear cartridge stages: PPC, RO and T33",
      "Smart front indicators for reset, flush and filter life",
    ],
    howItWorks: [
      "Install the under-sink unit with the supplied tubing, faucet and fittings.",
      "PPC captures particles and chlorine; RO removes dissolved impurities; T33 polishes taste.",
      "Use the front indicators to flush, reset and track cartridge status.",
    ],
    faq: [
      {
        question: "What is the difference between 100G and 600G?",
        answer:
          "600G is the higher-output system with a fuller installation kit and three primary cartridge stages (PPC, RO, T33). 100G is the more compact option.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Warranty terms will be published once finalised.",
  },
  {
    id: "blu-cartridge-ppc",
    slug: "blu-cartridge-ppc",
    sku: "BLU-CART-PPC",
    name: "Blu PPC Cartridge",
    shortName: "PPC Cartridge",
    category: "filters",
    family: "Filter Cartridges",
    description:
      "PP Cotton Carbon Composite filter that removes suspended particles, adsorbs residual chlorine, and improves taste.",
    shortDescription: "PP cotton carbon composite pre-filter cartridge.",
    priceMinor: 49900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "particles", label: "Removes suspended particles" },
      { id: "chlorine", label: "Adsorbs residual chlorine" },
      { id: "taste", label: "Improves taste" },
    ],
    specs: [
      { label: "Type", value: "PPC — PP Cotton Carbon Composite", pending: false },
      { label: "Filtration accuracy", value: "5 μm", pending: false },
      { label: "Service life", value: "8–12 months", pending: false },
      { label: "Water temperature", value: "4°C–38°C", pending: false },
      { label: "Water pressure", value: "0.1–0.4 MPa", pending: false },
    ],
    media: {
      primary: "cartridge-ppc-primary",
      gallery: ["cartridge-ppc-primary"],
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-filter-100g", "blu-filter-600g", "blu-cartridge-ro", "blu-cartridge-t33"],
    seo: {
      title: "Blu PPC Filter Cartridge",
      description: "PP cotton carbon composite replacement cartridge for Blu RO systems.",
    },
    benefits: ["First-stage protection for your RO system", "Helps chlorine and sediment control"],
    howItWorks: ["Twist-lock into the compatible Blu RO housing and reset the filter indicator after replacement."],
    faq: [
      {
        question: "How often should I replace the PPC cartridge?",
        answer: "Typically every 8–12 months, depending on local water quality and usage.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Consumable cartridges follow published replacement guidance.",
  },
  {
    id: "blu-cartridge-ro",
    slug: "blu-cartridge-ro",
    sku: "BLU-CART-RO-600",
    name: "Blu RO Membrane Cartridge",
    shortName: "RO Cartridge",
    category: "filters",
    family: "Filter Cartridges",
    description:
      "RO Reverse Osmosis Membrane Filter that removes pesticides, bacteria, heavy metal ions and other impurities from water.",
    shortDescription: "Reverse osmosis membrane cartridge rated to 600 GPD.",
    priceMinor: 129900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "impurities", label: "Removes dissolved impurities" },
      { id: "metals", label: "Helps reduce heavy metal ions" },
      { id: "output", label: "Rated 600 GPD output" },
    ],
    specs: [
      { label: "Type", value: "RO Reverse Osmosis Membrane", pending: false },
      { label: "Rated water output", value: "600 GPD", pending: false },
      { label: "Service life", value: "24–36 months", pending: false },
      { label: "Water temperature", value: "4°C–38°C", pending: false },
      { label: "Water pressure", value: "0.1–0.4 MPa", pending: false },
    ],
    media: {
      primary: "cartridge-ro-primary",
      gallery: ["cartridge-ro-primary"],
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-filter-100g", "blu-filter-600g", "blu-cartridge-ppc", "blu-cartridge-t33"],
    seo: {
      title: "Blu RO Membrane Cartridge",
      description: "600 GPD reverse osmosis membrane replacement cartridge for Blu RO systems.",
    },
    benefits: ["Core purification stage", "Longer service life than pre/post carbon stages"],
    howItWorks: ["Install in the RO bay of a compatible Blu purifier and flush according to the system guide."],
    faq: [
      {
        question: "Is this cartridge only for the 600G system?",
        answer:
          "It is rated 600 GPD. Confirm bay compatibility for your Blu RO model before ordering.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Consumable cartridges follow published replacement guidance.",
  },
  {
    id: "blu-cartridge-t33",
    slug: "blu-cartridge-t33",
    sku: "BLU-CART-T33",
    name: "Blu T33 Cartridge",
    shortName: "T33 Cartridge",
    category: "filters",
    family: "Filter Cartridges",
    description:
      "Post Activated Carbon Filter that improves water taste, helps prevent secondary contamination, and delivers a cleaner finish.",
    shortDescription: "Post-activated carbon taste cartridge.",
    priceMinor: 39900,
    currency: "ZAR",
    availability: "available",
    features: [
      { id: "taste", label: "Improves finished water taste" },
      { id: "polish", label: "Post-carbon polish stage" },
      { id: "flow", label: "Rated flow 3 L/min" },
    ],
    specs: [
      { label: "Type", value: "T33 Post Activated Carbon", pending: false },
      { label: "Rated water flow", value: "3 L/min", pending: false },
      { label: "Service life", value: "6–12 months", pending: false },
      { label: "Water temperature", value: "4°C–38°C", pending: false },
      { label: "Water pressure", value: "0.1–0.4 MPa", pending: false },
    ],
    media: {
      primary: "cartridge-t33-primary",
      gallery: ["cartridge-t33-primary"],
    },
    compatibleAddons: [],
    relatedProductIds: ["blu-filter-100g", "blu-filter-600g", "blu-cartridge-ppc", "blu-cartridge-ro"],
    seo: {
      title: "Blu T33 Post Carbon Cartridge",
      description: "Post-activated carbon replacement cartridge for Blu RO systems.",
    },
    benefits: ["Final taste polish after RO", "Helps keep dispensed water tasting clean"],
    howItWorks: ["Fit into the T33 bay and replace on the recommended 6–12 month cycle."],
    faq: [
      {
        question: "Do I need T33 if I already have RO?",
        answer:
          "T33 is the finishing taste stage after RO. It is recommended wherever the system includes a T33 bay.",
      },
    ],
    shippingNote: "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote: "Consumable cartridges follow published replacement guidance.",
  },
];

export const categories: CategoryMeta[] = [
  {
    id: "water-systems",
    slug: "water-systems",
    name: "Water Systems",
    heroHeading: "Better Water. Better Everyday Living.",
    heroBody:
      "Under-sink systems for boiling, ice-cold, sparkling and ambient water — plus a dedicated Blu water chiller.",
    href: "/water-systems",
  },
  {
    id: "dehumidifiers",
    slug: "dehumidifiers",
    name: "Dehumidifiers",
    heroHeading: "A Drier Home. A Better Life.",
    heroBody:
      "Take control of excess moisture, condensation and dampness for fresher, more comfortable living.",
    href: "/dehumidifiers",
  },
  {
    id: "filters",
    slug: "filters",
    name: "Filters",
    heroHeading: "Purer water, stage by stage.",
    heroBody:
      "Blu RO systems in 100G and 600G, with PPC, RO and T33 replacement cartridges.",
    href: "/shop?category=filters",
  },
  {
    id: "taps",
    slug: "taps",
    name: "Taps",
    heroHeading: "The countertop finish.",
    heroBody: "The Blu Smart Tap — the fully digital tap for the Blu 4-in-1.",
    href: "/shop?category=taps",
  },
];
