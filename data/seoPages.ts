export interface CategorySeoStep {
  title: string;
  text: string;
}

export interface CategorySeoPage {
  slug: string;
  primaryKeyword: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  directQuestion?: string;
  directAnswer: string;
  intro: string;
  buyerPaths?: Array<{ id: string; title: string; text: string; action: string; guideHref?: string }>;
  operationGuide?: { title: string; intro: string; steps: CategorySeoStep[] };
  comparisonTitle?: string;
  comparisonAnswer?: string;
  comparisonNote?: string;
  selectionTitle: string;
  selectionSteps: CategorySeoStep[];
  workflowTitle: string;
  workflowIntro: string;
  workflowSteps: CategorySeoStep[];
  quotationChecklist: string[];
  faqQuestions: string[];
  productIds: string[];
}

export const categorySeoPages: Record<string, CategorySeoPage> = {
  'sts-prepaid-electricity-meter': {
    slug: 'sts-prepaid-electricity-meter',
    primaryKeyword: 'STS prepaid electricity meter',
    title: 'STS Prepaid Electricity Meters – Single & Three Phase',
    description:
      'Learn what STS means and how to enter a 20-digit token. Compare CA168 single-phase and CA368 three-phase meters, keypad options and remote reading.',
    eyebrow: 'Electricity metering',
    h1: 'STS Prepaid Electricity Meters',
    directQuestion: 'What does STS mean on a prepaid electricity meter?',
    directAnswer:
      'STS stands for Standard Transfer Specification. After buying electricity, enter the 20-digit credit token for your meter on its keypad or paired customer interface unit (CIU). The meter can accept the token offline.',
    intro:
      'Choose a CA168 for single-phase service or a CA368 for three-phase service. Use the built-in keypad if customers can reach the meter. For a locked cabinet, choose a model with a compatible indoor CIU.',
    buyerPaths: [
      {
        id: 'mini_grid',
        title: 'Mini-grid developers and EPCs',
        text: 'Share the site count, connections per site, electrical service, vending platform and network coverage. Define local token recharge, remote reading and pilot acceptance separately, including loss of connectivity and credit recovery checks.',
        action: 'Discuss a mini-grid pilot',
        guideHref: '/solutions/solar-mini-grid-metering/',
      },
      {
        id: 'utility_tender',
        title: 'Utilities and tender procurement',
        text: 'Send the tender reference, technical schedules, quantities and submission deadline. We match the proposed meter configuration and supporting documents to your utility requirements, clause by clause.',
        action: 'Discuss tender requirements',
      },
      {
        id: 'manufacturing_partner',
        title: 'Local meter manufacturers and partners',
        text: 'Build on established OEM, SKD and CKD manufacturing cooperation. Define the complete-meter, assembly or component supply format, annual volume, local operations, testing, firmware, branding and training requirements.',
        action: 'Discuss manufacturing requirements',
        guideHref: '/solutions/oem-skd-ckd-meter-manufacturing/',
      },
    ],
    comparisonTitle:
      'Which STS electricity meter should I choose?',
    comparisonAnswer:
      'For local keypad top-ups, choose the CA168-L01 or CA368-WS21. For cellular readings, select the CA168-CS23 or CA368-WS23 with a GPRS module. For a locked single-phase cabinet, the DIN-rail CA168-S-NS06 can pair with an indoor CIU and send readings to a LoRaWAN gateway.',
    comparisonNote:
      'For a meter with external current transformers (CTs), match the CT ratio and secondary current to the meter input. Send the service voltage, current or CT ratio, wiring, installation location and preferred network for a recommendation.',
    selectionTitle: 'How to select an STS prepaid electricity meter',
    selectionSteps: [
      {
        title: 'Define the electrical service',
        text: 'Confirm single-phase or three-phase service, nominal voltage, frequency, maximum current and whether an external current transformer is required.',
      },
      {
        title: 'Choose direct or split customer access',
        text: 'Use a built-in keypad where customers can reach the meter. Use a DIN-rail or protected meter with a Customer Interface Unit when the main meter is outside, locked or pole-mounted.',
      },
      {
        title: 'Select the communication architecture',
        text: 'Standalone STS supports local token entry. GPRS can provide direct cellular connectivity, while LoRaWAN can aggregate many meters through shared gateways.',
      },
      {
        title: 'Define vending and integration',
        text: 'Document the vending platform, key-management responsibilities, sales channels, mobile-money flow and any API connection to existing utility systems.',
      },
      {
        title: 'Confirm compliance and pilot conditions',
        text: 'List the destination standards, utility specifications, test documents and representative pilot checks required before a production order.',
      },
    ],
    workflowTitle: 'How STS electricity token recharge works',
    workflowIntro:
      'The vending system creates a credit token for one meter. Check the meter number before paying, then keep the receipt until the meter shows the new balance.',
    workflowSteps: [
      {
        title: '1. Register the meter',
        text: 'The operator records the meter identity and required vending configuration in the prepaid management system.',
      },
      {
        title: '2. Sell electricity credit',
        text: 'The customer purchases a selected credit amount through an approved sales or payment channel.',
      },
      {
        title: '3. Generate the token',
        text: 'The vending system produces a 20-digit token associated with that meter and transaction.',
      },
      {
        title: '4. Load and consume credit',
        text: 'The customer enters the token on the meter or CIU; the meter accepts valid credit and deducts it as electricity is consumed.',
      },
    ],
    quotationChecklist: [
      'Single-phase, three-phase or CT-operated service',
      'Nominal voltage, frequency and maximum current or CT ratio',
      'Wiring, enclosure and installation location',
      'Built-in keypad or split Customer Interface Unit',
      'Standalone STS, GPRS, LoRaWAN, PLC or other communication requirement',
      'Vending platform, key management, payment channel and API scope',
      'Estimated quantity, rollout schedule and pilot acceptance criteria',
      'Destination standards, utility specifications and required documentation',
    ],
    faqQuestions: [
      'What should a solar mini-grid operator confirm before selecting prepaid meters?',
      'Which parts of an STS metering system need an internet connection?',
      'What should a buyer send for a utility tender or local manufacturing discussion?',
      'What is an STS prepaid electricity meter?',
      'When should a project use a three-phase prepaid electricity meter?',
      'What is the difference between the CA368 GPRS and standalone STS models?',
      'When should a utility choose a split keypad prepaid meter?',
      'Does every prepaid meter need a SIM card?',
      'How does a token based prepaid meter work?',
    ],
    productIds: [
      'ca168-lorawan',
      'ca168-gprs',
      'ca168-sts',
      'ca368-gprs',
      'ca368-sts',
      'ct-meter',
    ],
  },
  'sts-prepaid-water-meter': {
    slug: 'sts-prepaid-water-meter',
    primaryKeyword: 'STS prepaid water meter',
    title: 'STS Prepaid Water Meters – Multi-Jet & Ultrasonic',
    description:
      'Compare CA568 prepaid water meters by pipe size, flow range and keypad access. Choose plastic or brass multi-jet meters or an R250 ultrasonic meter.',
    eyebrow: 'Water metering',
    h1: 'STS Prepaid Water Meters for Utility and Community Projects',
    directQuestion: 'How do you top up a water meter in a pit?',
    directAnswer:
      'Enter the 20-digit STS token on a compatible indoor keypad (CIU). The CIU sends the token to the meter over a local link. Test that link with the pit cover closed. For remote readings, check LoRaWAN or cellular coverage separately at the meter.',
    intro:
      'For DN15, DN20 or DN25, compare the CA568-R01 multi-jet meter with the CA568-R22 ultrasonic meter. For DN32, DN40 or DN50, choose the brass CA568-R01. For an R250 flow range ratio, choose the CA568-R22.',
    buyerPaths: [
      {
        "id": "water_utility",
        "title": "Water utilities and operators",
        "text": "Plan the full collection cycle: tariffs, credit sales, customer accounts, meter readings and reconciliation. Match flow, pressure and water quality to the meter; define valve rules, reading intervals, exception handling and maintenance records across the service area.",
        "action": "Discuss utility water metering"
      },
      {
        "id": "community_water",
        "title": "Community water supply",
        "text": "For village networks and shared supply schemes, define who collects payment and assists customers. Check intermittent supply, low flows, meter-box access and recharge availability. Agree low-credit and valve rules, local maintenance and the daily collection-to-credit reconciliation workflow.",
        "action": "Plan community water supply"
      },
      {
        "id": "property_water",
        "title": "Properties, estates and campuses",
        "text": "Map tenant meters and common-area consumption separately. Define move-in and move-out readings, credit balances, valve access and maintenance visits. Plan accessible customer recharge, remote reading where available, and an auditable handover when occupants or meters change.",
        "action": "Plan property water metering"
      },
      {
        "id": "water_integrator",
        "title": "Engineering and system integrators",
        "text": "Bring the hydraulic schedule, installation drawings, valve requirements and platform interfaces. Define meter-to-account mapping, reading formats, payment and credit reconciliation, gateway coverage and commissioning tests. Include maintenance access, spare units and handover documentation in the scope.",
        "action": "Discuss water-system integration"
      }
    ],
    comparisonTitle: 'Plastic, brass or ultrasonic: which prepaid water meter fits the project?',
    comparisonAnswer:
      'The CA568-R01 comes in plastic or brass with an optional LoRaWAN link. The CA568-R22 uses ultrasound to measure flow without a moving impeller and supports LoRaWAN or GPRS. Check gateway coverage for LoRaWAN or cellular reception for GPRS at the installation point.',
    comparisonNote:
      'For a model recommendation, send the pipe size, flow range, pressure, water temperature and installation layout, along with your remote-reading requirements.',
    operationGuide: {
      "title": "Valve control, maintenance and reconciliation for prepaid water projects",
      "intro": "A prepaid water project needs an agreed operating procedure as well as a meter. Specify the credit-control valve separately from back-flow protection, then test customer recharge, service restoration, maintenance and transaction records with the selected configuration.",
      "steps": [
        {
          "title": "1. Specify the valve and water conditions",
          "text": "Match the valve to pipe size, pressure, flow and sediment conditions. The CA568-R01 includes a non-return valve for back-flow protection. Specify the credit-control valve material separately, including ceramic construction when your project requires it."
        },
        {
          "title": "2. Agree credit and service rules",
          "text": "Define low-credit warnings, any supported emergency-credit policy, closure and reopening conditions, and who assists customers. Test a valid token, a rejected or repeated token and loss of connectivity. Use the operator-approved water-service policy for the project."
        },
        {
          "title": "3. Plan access and maintenance",
          "text": "Choose a reachable keypad or a split CIU, then verify the link at the actual installation. Plan isolation, battery and valve checks, spare meters and authorised service access. Keep final readings and balance-transfer records when replacing a meter."
        },
        {
          "title": "4. Reconcile events before scaling",
          "text": "Match payment references, issued tokens, meter accounts and time-stamped readings. Track delayed data, failed recharge and valve-state exceptions separately. Agree observation periods and acceptance criteria, then retain the pilot logs and handover records."
        }
      ]
    },
    selectionTitle: 'How to select an STS prepaid water meter',
    selectionSteps: [
      {
        title: 'Define hydraulic requirements',
        text: 'Confirm nominal pipe size, expected minimum and permanent flow, pressure, water temperature, water quality and installation orientation.',
      },
      {
        title: 'Choose the measurement principle',
        text: 'Multi-jet meters use a mechanical measuring mechanism. Ultrasonic meters have no moving measuring parts and should be evaluated against flow profile and lifecycle requirements.',
      },
      {
        title: 'Choose body and customer access',
        text: 'Specify plastic or brass body, integrated keypad or separate CIU, meter-box access and any valve or back-flow requirement.',
      },
      {
        title: 'Plan remote reading',
        text: 'Define LoRaWAN frequency, meter density, gateway locations, backhaul, reporting interval and remote-control scope, then test representative sites.',
      },
      {
        title: 'Confirm documentation and rollout',
        text: 'List destination requirements, quantity, installation training, commissioning workflow and pilot acceptance tests before scale-up.',
      },
    ],
    workflowTitle: 'How STS water credit and remote reading fit together',
    workflowIntro:
      'STS prepayment and remote meter reading solve different parts of the operating workflow. The token transfers credit to the registered meter; LoRaWAN or another communication layer can carry readings and supported control messages to the operator.',
    workflowSteps: [
      {
        title: '1. Configure the meter',
        text: 'The operator registers the meter, tariff rules, customer access method and any communication settings.',
      },
      {
        title: '2. Issue water credit',
        text: 'A vending system generates a 20-digit token after the customer purchases credit.',
      },
      {
        title: '3. Enter the token',
        text: 'The customer loads the token through the meter keypad or CIU according to the installation design.',
      },
      {
        title: '4. Read and manage remotely',
        text: 'Where configured, gateways and the back-end system collect readings and support remote-management functions.',
      },
    ],
    quotationChecklist: [
      'Pipe size and expected minimum, permanent and overload flow',
      'Water pressure, temperature, quality and installation orientation',
      'Plastic or brass body preference',
      'Multi-jet or ultrasonic measurement principle',
      'Valve, back-flow and customer recharge workflow',
      'Integrated keypad, CIU and meter-box access',
      'LoRaWAN frequency, meter density, gateway and backhaul plan',
      'Quantity, destination requirements and pilot acceptance criteria',
    ],
    faqQuestions: [
      "What should I specify for a ceramic-valve prepaid water meter?",
      "Can a split or standalone prepaid water meter work without continuous internet?",
      "How should water-meter valve and credit exceptions be reconciled?",

      'How should a water operator reconcile prepaid collections and consumption?',
      'What should a community water project test before rollout?',
      'What should properties and integrators plan for water-meter maintenance?',
      'What is an STS prepaid water meter?',
      'What is the difference between brass and plastic water meters?',
      'What is the difference between multi-jet and ultrasonic prepaid water meters?',
      'What information is needed for a LoRaWAN smart water meter quotation?',
      'How should a utility plan LoRaWAN coverage for smart water meters?',
      'Can ultrasonic meters work without a CIU?',
    ],
    productIds: [
      'water-multi-jet-plastic',
      'water-multi-jet-brass',
      'water-ultrasonic',
    ],
  },
  'sts-prepaid-gas-meter': {
    slug: 'sts-prepaid-gas-meter',
    primaryKeyword: 'STS prepaid gas meter',
    title: 'STS Prepaid Gas Meter for Utility Projects',
    description:
      'Explore the CA768-K02 STS prepaid gas meter: G1.6-G4 flow options, 20-digit token recharge, credit alerts and optional remote reading.',
    eyebrow: 'Gas metering',
    h1: 'STS Prepaid Gas Meter with Token Prepayment and Remote Reading',
    directAnswer:
      'An STS prepaid gas meter deducts purchased credit and uses a 20-digit token for recharge. The CalinMeters CA768-K02 offers G1.6, G2.5 and G4 diaphragm-meter configurations with optional LoRaWAN, NB-IoT, GPRS or 3G communication. Match the meter to your gas type, flow and pressure, then choose customer recharge and remote-reading options.',
    intro:
      'The CA768-K02 combines diaphragm measurement, keypad recharge and credit alerts for pipeline, residential and PAYG gas projects. Plan installation, valve operation and maintenance with the responsible gas operator and the requirements of the destination market.',
    buyerPaths: [
      {
        "id": "pipeline_gas",
        "title": "Pipeline natural gas",
        "text": "Match the meter to gas composition, service pressure and household or commercial flow demand. Define tariff and credit handling, reading intervals, and the operator-approved valve and maintenance procedures for the distribution network.",
        "action": "Discuss pipeline gas metering"
      },
      {
        "id": "community_gas",
        "title": "Centralized residential gas supply",
        "text": "Plan customer-to-meter mapping across blocks or estates, accessible token entry and representative indoor radio tests. Define account changes, common-service responsibilities, valve-event response, maintenance access and reconciliation of customer credit sales.",
        "action": "Plan residential gas metering"
      },
      {
        "id": "payg_gas",
        "title": "PAYG gas services",
        "text": "Design the payment-to-credit journey, token delivery, failed-payment handling and reconciliation. PAYG is the commercial model; specify the actual gas supply, pressure and flow separately. Agree low-credit messages and valve procedures with the responsible gas operator.",
        "action": "Discuss a PAYG gas project"
      }
    ],
    selectionTitle: 'How to specify an STS prepaid gas meter',
    selectionSteps: [
      {
        title: 'Define the gas service',
        text: 'State the gas type, meter class, nominal and maximum flow, working pressure, installation orientation and ambient conditions.',
      },
      {
        title: 'Document valve operation',
        text: 'Define low-credit behavior, valve close and reopen rules, emergency procedures and customer-support responsibilities.',
      },
      {
        title: 'Choose customer recharge access',
        text: 'Confirm where the meter will be installed and whether customers use its keypad directly or need a separate interface indoors.',
      },
      {
        title: 'Select remote communication',
        text: 'Match LoRaWAN, NB-IoT, GPRS or 3G to site coverage and reporting needs. Plan gateway locations or SIM subscriptions and the connection to the management platform.',
      },
      {
        title: 'Confirm market requirements and pilot',
        text: 'Identify the utility specifications, approvals, test documents, installation procedures and pilot acceptance criteria required in the destination market.',
      },
    ],
    workflowTitle: 'How prepaid gas token recharge works',
    workflowIntro:
      'The vending system links each credit purchase to a registered gas meter. Customers load the token at the keypad or configured interface, and the meter follows the gas operator’s credit and valve rules. Optional communication carries readings to the management platform.',
    workflowSteps: [
      {
        title: '1. Register the customer meter',
        text: 'The operator configures the meter identity, vending relationship and gas-service rules.',
      },
      {
        title: '2. Purchase gas credit',
        text: 'The customer pays through an approved sales or payment channel.',
      },
      {
        title: '3. Generate and enter the token',
        text: 'The vending system issues a 20-digit token for entry on the meter keypad or configured customer interface.',
      },
      {
        title: '4. Apply the operating procedure',
        text: 'The meter updates credit and follows the configured low-credit and valve workflow; staff handle exceptions under the utility procedure.',
      },
    ],
    quotationChecklist: [
      'Gas type and service conditions',
      'G1.6, G2.5 or G4 meter class and required flow range',
      'Working pressure, installation orientation and environment',
      'Valve close, reopen, emergency and support procedures',
      'Keypad or separate customer interface requirement',
      'LoRaWAN, NB-IoT, GPRS or 3G communication plan',
      'Quantity, rollout schedule and pilot acceptance tests',
      'Destination utility specifications, approvals and required documentation',
    ],
    faqQuestions: [
      'Which gas applications does CalinMeters serve?',
      'How should a utility choose a prepaid gas meter?',
      'Why use LoRaWAN for a prepaid gas meter project?',
      'What information is needed for a prepaid gas meter quotation?',
      'How does a token based prepaid meter work?',
      'Does every prepaid meter need a SIM card?',
    ],
    productIds: ['ca768-lorawan'],
  },
};

export function getCategorySeoPage(slug: string) {
  return categorySeoPages[slug];
}
