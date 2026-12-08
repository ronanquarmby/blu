export const filterFaqs = [
  {
    question: "Why filter water in a South African home?",
    answer:
      "Municipal water is treated before it reaches a neighbourhood, but what arrives at the kitchen tap can still taste of chlorine, carry particles from pipes and storage, and hold dissolved impurities that change how water tastes in drinking, tea and cooking. A home filter lets you choose the water you pour.",
  },
  {
    question: "What does the Blu 600G do besides cleaning the water?",
    answer:
      "The 600G is a three-stage under-sink purifier. The PPC stage takes on particles and residual chlorine, the RO membrane reduces dissolved impurities, and the T33 stage polishes taste. Starter cartridges and an installation kit are included, and the unit has indicators for the cartridge stages.",
  },
  {
    question: "How often do the cartridges need replacing?",
    answer:
      "The PPC pre-filter is replaced every 6 months. The RO membrane and the T33 taste cartridge are replaced once a year. Starter cartridges come with the filter.",
  },
  {
    question: "Which cartridge is changed every 6 months?",
    answer:
      "The PPC pre-filter. It is the first stage, so it meets the incoming water before the membrane.",
  },
  {
    question: "Can I subscribe to replacement cartridges?",
    answer:
      "Yes. When you buy a Blu filter you can add a cartridge subscription that sends the PPC every 6 months and the RO membrane and T33 once a year, at a discount to buying each cartridge on its own. The subscription price is still to be confirmed.",
  },
] as const;

export const cartridgePlan = [
  {
    id: "ppc",
    name: "PPC",
    title: "Pre-filter",
    cadence: "Every 6 months",
    detail: "Meets the incoming water first. Catches particles and residual chlorine before they reach the membrane.",
    image: "/assets/products/filters/cartridge-ppc.png",
    href: "/products/blu-cartridge-ppc",
  },
  {
    id: "ro",
    name: "RO",
    title: "Membrane",
    cadence: "Once a year",
    detail: "The purification stage. Reduces dissolved impurities after the pre-filter has done its work.",
    image: "/assets/products/filters/cartridge-ro.png",
    href: "/products/blu-cartridge-ro",
  },
  {
    id: "t33",
    name: "T33",
    title: "Taste polish",
    cadence: "Once a year",
    detail: "The finishing carbon stage. Improves taste before the water is poured.",
    image: "/assets/products/filters/cartridge-t33.png",
    href: "/products/blu-cartridge-t33",
  },
] as const;
