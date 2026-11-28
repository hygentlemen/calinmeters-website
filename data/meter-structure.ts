export interface MeterFeature {
  number: number;
  title: string;
  description: string;
}

export interface MeterStructure {
  productId: string;
  format: 'single-phase' | 'three-phase';
  modular: boolean;
  keypadColumns: 3 | 4;
  configuration: string;
  features: MeterFeature[];
}

const keypadFeatures: MeterFeature[] = [
  {
    number: 1,
    title: 'Meter display',
    description: 'Read the information returned by the meter. The display sequence and available readings depend on its configuration.',
  },
  {
    number: 2,
    title: 'Built-in keypad',
    description: 'Enter the STS token issued for this meter and check its response. A separate CIU is a configuration option, not the same part as this keypad.',
  },
  {
    number: 3,
    title: 'Terminal cover',
    description: 'The lower cover protects the wiring area. Keep covers and seals intact; electrical installation and access belong to a qualified installer.',
  },
];

const moduleFeature: MeterFeature = {
  number: 4,
  title: 'Communication-module compartment',
  description: 'The upper compartment houses the selected communication module. Confirm the fitted module and network requirements for the ordered configuration.',
};

/** Product identities, specifications and document links remain in data/products.ts. */
export const meterStructures: MeterStructure[] = [
  {
    productId: 'ca168-gprs',
    format: 'single-phase',
    modular: true,
    keypadColumns: 4,
    configuration: 'Single-phase keypad meter with modular communication options',
    features: [...keypadFeatures, moduleFeature],
  },
  {
    productId: 'ca168-sts',
    format: 'single-phase',
    modular: false,
    keypadColumns: 3,
    configuration: 'Single-phase keypad meter for standalone STS prepayment',
    features: keypadFeatures,
  },
  {
    productId: 'ca368-gprs',
    format: 'three-phase',
    modular: true,
    keypadColumns: 3,
    configuration: 'Three-phase keypad meter with modular communication options',
    features: [...keypadFeatures, moduleFeature],
  },
  {
    productId: 'ca368-sts',
    format: 'three-phase',
    modular: false,
    keypadColumns: 3,
    configuration: 'Three-phase keypad meter for standalone STS prepayment',
    features: keypadFeatures,
  },
];
