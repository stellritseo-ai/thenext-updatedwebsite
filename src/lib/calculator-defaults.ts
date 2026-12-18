export interface CalculatorOption {
  label: string;
  price: number;
  hours: number;
}

export interface CalculatorServiceItem {
  id: string;
  name: string;
  category: string;
  included: string;
  excluded: string;
  options: CalculatorOption[];
}

export interface CalculatorConfig {
  bookingUrl: string;
  phoneDisplay: string;
  minVisitCharge: number;
  summaryEyebrow: string;
  summaryTitle: string;
  summarySubtitle: string;
  materialsNote: string;
  services: CalculatorServiceItem[];
  updatedAt?: string;
}

export const DEFAULT_CALCULATOR_CONFIG: CalculatorConfig = {
  bookingUrl:
    "https://book.housecallpro.com/book/The-Next-Level-Handyman-LLC/0f0f84140c8345cd85f07df176d6ee53",
  phoneDisplay: "(815) 401-2059",
  minVisitCharge: 125,
  summaryEyebrow: "Instant Estimate",
  summaryTitle: "Your Running Quote",
  summarySubtitle:
    "Upfront flat-rate pricing with zero material markups. Pay only when the work is complete.",
  materialsNote:
    "Minimum visit charge is $125 (1 hr minimum covering travel & setup). Customer supplies fixtures/mounts or pays exact receipt cost with zero markup.",
  services: [
    {
      id: "tv-mounting",
      name: "TV mounting",
      category: "Mounting & Installs",
      included: "Stud mounting on drywall, leveling, and bracket installation.",
      excluded:
        "Customer supplies mount; masonry/fireplace or in-wall cord kits quoted separately.",
      options: [
        { label: 'Standard TV Mount (up to 65") — $185', price: 185, hours: 1.5 },
        { label: 'Large TV Mount (65"–85") — $225', price: 225, hours: 2.0 },
      ],
    },
    {
      id: "light-fixture-replacement",
      name: "Light fixture replacement",
      category: "Electrical & Lighting",
      included:
        "Swap existing interior or exterior light fixture on existing box (up to 10 ft).",
      excluded:
        "Customer provides new fixture; running new wiring or tall chandeliers.",
      options: [
        { label: "Standard Light Fixture Swap — $150", price: 150, hours: 1.0 },
        {
          label: "High Ceiling / Multi-Tier Fixture — $210",
          price: 210,
          hours: 1.5,
        },
      ],
    },
    {
      id: "ceiling-fan-installation",
      name: "Ceiling fan installation",
      category: "Electrical & Lighting",
      included:
        "Assemble and install customer-supplied fan on existing fan-rated box.",
      excluded: "Installing new fan-rated brace/box or running new circuits.",
      options: [
        {
          label: "Standard Ceiling Fan (up to 10 ft) — $225",
          price: 225,
          hours: 1.75,
        },
        { label: "Vaulted / High Ceiling Fan — $285", price: 285, hours: 2.25 },
      ],
    },
    {
      id: "faucet-replacement",
      name: "Faucet replacement",
      category: "Plumbing Fixtures",
      included:
        "Remove old faucet, install customer-supplied faucet, connect supply lines & leak-test.",
      excluded:
        "Customer provides faucet; replacing corroded shut-off valves or sink traps if damaged.",
      options: [
        {
          label: "Bathroom or Kitchen Faucet Replacement — $200",
          price: 200,
          hours: 1.5,
        },
        {
          label: "Utility / Laundry Tub Faucet Replacement — $200",
          price: 200,
          hours: 1.5,
        },
      ],
    },
    {
      id: "toilet-installation",
      name: "Toilet installation",
      category: "Plumbing Fixtures",
      included:
        "Remove old toilet, install new customer-supplied toilet with wax ring & bolts, leak-test.",
      excluded:
        "Flange repair, subfloor repair, or haul-away disposal if requested separately.",
      options: [
        { label: "Standard Toilet Installation — $225", price: 225, hours: 1.75 },
      ],
    },
    {
      id: "drywall-patch",
      name: "Drywall patch",
      category: "Drywall & Surfaces",
      included:
        "Backing, drywall board patch, tape, compound coats, and smooth sand ready for paint.",
      excluded:
        "Color-matched painting (available as add-on) or major water-damage framing.",
      options: [
        { label: "Standard Wall Drywall Patch — $250", price: 250, hours: 2.0 },
        { label: "Ceiling Repair — Small Patch — $250", price: 250, hours: 2.0 },
        {
          label: "Ceiling Repair — Medium / Textured Tier — $350",
          price: 350,
          hours: 3.0,
        },
      ],
    },
    {
      id: "interior-wall-painting",
      name: "Interior wall painting",
      category: "Painting",
      included:
        "Surface prep, masking, drop cloths, and two coats on standard room walls.",
      excluded:
        "Customer supplies paint (or exact receipt cost); heavy drywall repair.",
      options: [
        { label: "Standard Room Interior Walls — $450", price: 450, hours: 4.0 },
        {
          label: "Large Room / High Wall Interior — $575",
          price: 575,
          hours: 5.5,
        },
      ],
    },
    {
      id: "ceiling-painting",
      name: "Ceiling painting",
      category: "Painting",
      included:
        "Floor/furniture protection, edge masking, and smooth ceiling coverage.",
      excluded:
        "Paint at receipt cost if provided by us; stain-blocking primer for heavy water stains.",
      options: [
        {
          label: "Standard Room Ceiling Painting — $350",
          price: 350,
          hours: 3.0,
        },
        {
          label: "Large / Open-Concept Ceiling Painting — $450",
          price: 450,
          hours: 4.0,
        },
      ],
    },
    {
      id: "furniture-assembly",
      name: "Furniture assembly",
      category: "Home Projects",
      included: "Assembly, leveling, hardware check, and tidy box breakdown.",
      excluded:
        "Wall anchoring brackets unless provided; hauling away old furniture.",
      options: [
        { label: "Standard Furniture Assembly — $200", price: 200, hours: 1.5 },
        {
          label: "Large Wardrobe / Multi-Piece Unit — $275",
          price: 275,
          hours: 2.5,
        },
      ],
    },
    {
      id: "gutter-cleaning",
      name: "Gutter cleaning",
      category: "Exterior Maintenance",
      included:
        "Hand-clear debris from accessible gutters, flush check downspouts, bag debris.",
      excluded: "Gutter guard removal/reinstall or steep 3-story roofs.",
      options: [
        {
          label: "Single-Story Gutter Cleaning — $150",
          price: 150,
          hours: 1.5,
        },
        {
          label: "Two-Story Gutter Cleaning — $225",
          price: 225,
          hours: 2.25,
        },
      ],
    },
    {
      id: "dryer-vent-cleaning",
      name: "Dryer vent cleaning",
      category: "Exterior Maintenance",
      included:
        "Disconnect dryer, rotary-brush & vacuum vent duct, reconnect, verify airflow.",
      excluded:
        "Replacing damaged rigid ducts inside walls or roof-cap replacements.",
      options: [
        {
          label: "Standard Dryer Vent Cleaning — $150",
          price: 150,
          hours: 1.0,
        },
      ],
    },
    {
      id: "outlet-switch-smoke-detector",
      name: "Outlet, switch and smoke detector replacement",
      category: "Electrical & Lighting",
      included:
        "Safe swap on existing wiring with voltage test and cover plate alignment.",
      excluded: "Running new wiring or diagnosing panel/breaker faults.",
      options: [
        {
          label: "Outlet / Switch / Smoke Detector Swap — $125",
          price: 125,
          hours: 1.0,
        },
      ],
    },
    {
      id: "door-repair-adjustment",
      name: "Door repair and adjustment",
      category: "Doors & Hardware",
      included:
        "Adjust sticking/rubbing door, tighten hinges, align strike plate, or swap lockset.",
      excluded: "Full pre-hung frame replacement or custom millwork.",
      options: [
        {
          label: "Door Repair / Adjustment / Lockset — $125",
          price: 125,
          hours: 1.0,
        },
      ],
    },
    {
      id: "grab-bar-installation",
      name: "Grab bar installation",
      category: "Safety & Accessibility",
      included:
        "Anchored securely into studs or rated hollow-wall mounts; waterproof silicone seal.",
      excluded:
        "Customer supplies grab bar (or receipt cost); drilling porcelain tile if specialist bit needed.",
      options: [
        {
          label: "Standard Grab Bar Installation — $140",
          price: 140,
          hours: 1.0,
        },
      ],
    },
    {
      id: "blind-curtain-rod-installation",
      name: "Blind and curtain rod installation",
      category: "Mounting & Installs",
      included:
        "Precision measurement, stud/anchor mounting, level check, and hardware install.",
      excluded: "Customer supplies blinds/rods; high two-story foyer windows.",
      options: [
        {
          label: "Blind or Curtain Rod Installation — $125",
          price: 125,
          hours: 1.0,
        },
      ],
    },
  ],
};
