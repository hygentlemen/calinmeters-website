export interface SolutionSection {
  id?: string;
  title: string;
  intro?: string;
  items: Array<{ title: string; text: string }>;
}

export interface SolutionPageData {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  answer: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  sections: SolutionSection[];
  faqQuestions: string[];
  quoteTopic: string;
}

export const solutionPages: Record<string, SolutionPageData> = {
  'solar-mini-grid-metering': {
    slug: 'solar-mini-grid-metering',
    title: 'Solar Mini-grid Prepaid Metering and Technical Support',
    description: 'STS prepaid meters, vending and remote reading for solar mini-grid developers and EPCs, with standing product stock, Nigeria service support and China engineering response.',
    eyebrow: 'For mini-grid developers, operators and EPCs',
    h1: 'Prepaid metering from the first mini-grid pilot to rollout',
    answer: 'CalinMeters supplies prepaid electricity meters and supporting communication devices for solar mini-grids. We hold stock for mini-grid products, work with a service provider in Nigeria and provide direct technical support from our China headquarters. Start with a coordinated meter, vending and communication configuration, then validate it at your pilot site.',
    image: '/images/projects/meter-installation.jpeg',
    imageAlt: 'Field technician working on pole-mounted Calin electricity meter enclosures',
    imageCaption: 'Pole-mounted electricity meters for distribution-network connections.',
    sections: [
      {
        title: 'Choose the operating model before choosing the radio',
        items: [
          { title: 'Prepayment at the connection', text: 'Match the electrical service, maximum load, enclosure and customer keypad access. STS token entry supports local credit loading; define low-credit, overload and reconnection behaviour in the selected meter configuration.' },
          { title: 'Vending and payment reconciliation', text: 'Agree who runs vending, manages keys, receives payment confirmations and resolves duplicate or failed transactions. Link a payment reference, token transaction and meter account so the operator can reconcile collections with issued credit.' },
          { title: 'Remote reading and operations', text: 'Select cellular or a gateway-based architecture according to the model and site. Confirm radio coverage, gateway backhaul, reporting intervals and the handling of delayed data. Local token entry and remote communications have separate availability requirements.' },
          { title: 'Residential and productive-use loads', text: 'Plan single-phase household connections separately from three-phase shops, workshops, pumps and other productive-use loads. CT-operated metering requires a defined CT ratio and the appropriate external load-control arrangement.' },
        ],
      },
      {
        title: 'A deployment process your field team can follow',
        intro: 'Prepare, test, install and commission the complete metering system. Use the work instructions and keypad codes for your meter model and firmware.',
        items: [
          { title: '1. Prepare and register', text: 'Allocate meters and gateways to the site. Record device IDs, agree the configuration and provide the device list for registration. Select a representative sample set for pre-deployment testing.' },
          { title: '2. Test the complete chain', text: 'Connect sample meters, CIUs and gateways, verify backhaul, create test accounts and confirm that meter data reaches the management system. Test each gateway group before dispatch to site.' },
          { title: '3. Survey and install', text: 'Map the actual service area, test candidate gateway locations and check connectivity at each meter position. Install the devices and associate each connection with the correct operator account.' },
          { title: '4. Commission and hand over', text: 'Verify power, activation, customer supply, token loading and data reception before the field team leaves. Record exceptions, hand over the device/account list and agree the maintenance and escalation contacts.' },
        ],
      },
      {
        title: 'Pilot acceptance: agree the evidence before rollout',
        intro: 'Set acceptance thresholds and observation periods with the operator, then test the complete workflow before expanding the rollout.',
        items: [
          { title: 'Meter and account identity', text: 'Record the installed meter, CIU, gateway and customer-account mapping. Acceptance evidence: a signed device list and a successful test transaction for each sampled configuration.' },
          { title: 'Credit and reconciliation', text: 'Test valid recharge, rejected or repeated tokens, payment exceptions and balance updates. Acceptance evidence: matched transaction records and an exception-resolution log.' },
          { title: 'Connectivity and recovery', text: 'Test representative indoor/outdoor locations, loss of backhaul and restoration of supply. Acceptance evidence: time-stamped read records, recovery observations and a list of unresolved coverage gaps.' },
          { title: 'Operational handover', text: 'Confirm field training, spare-device allocation, account access and escalation. Record open actions and approvals; expand the rollout only after the agreed acceptance criteria are met.' },
        ],
      },
      {
        title: 'Deployment experience and partner support',
        items: [
          { title: 'Nigeria distribution-metering experience', text: 'CalinMeters supplied split-keypad single-phase meters, three-phase meters and DCUs for a Nigeria electricity-distribution project. Our experience covers meter supply, installation planning and system coordination for distribution metering.' },
          { title: 'A service provider in Nigeria', text: 'CalinMeters currently works with a service provider in Nigeria. Agree the service location, on-site responsibilities and visit arrangements for your project, with China headquarters supporting the technical work directly.' },
          { title: 'Service-provider cooperation in other countries', text: 'We are developing service-provider cooperation in additional markets. Installation firms, metering integrators and maintenance teams can discuss training, territory coverage, tools, spare parts and escalation responsibilities with us.' },
        ],
      },
    ],
    faqQuestions: ['What support is available for a solar mini-grid metering project?', 'Are mini-grid meters kept in stock?', 'Which parts of an STS metering system need an internet connection?', 'How does CalinMeters support programme-funded mini-grid procurement?'],
    quoteTopic: 'Solar mini-grid metering pilot',
  },
  'oem-skd-ckd-meter-manufacturing': {
    slug: 'oem-skd-ckd-meter-manufacturing',
    title: 'OEM, SKD and CKD Meter Manufacturing Cooperation',
    description: 'Plan OEM, SKD and CKD meter cooperation with CalinMeters: supply scope, factory quality-flow overview, PCBA and finished-meter checks, and model-specific test responsibilities.',
    eyebrow: 'For local meter factories and manufacturing partners',
    h1: 'Build your metering business with OEM, SKD and CKD cooperation',
    answer: 'Shenzhen Calinmeter Co., Ltd. offers established manufacturing cooperation for prepaid metering, including complete OEM products, SKD assemblies and CKD component supply. We work with partners on the product configuration, assembly boundary and production handover needed for their local operation.',
    image: '/images/manufacturing/board-inspection.jpg',
    imageAlt: 'Operator inspecting meter circuit boards at a factory inspection station',
    imageCaption: 'Circuit-board inspection at the CalinMeters factory.',
    sections: [
      {
        title: 'Three supply formats, one agreed product configuration',
        items: [
          { title: 'OEM: complete meters for your product offer', text: 'Finished-meter cooperation for partners who need a market-ready hardware supply format. Agree model selection, branding, labels, packaging, configuration and the documents needed for your destination and customer.' },
          { title: 'SKD: assemblies for local completion', text: 'Semi-knocked-down supply supports a defined set of local assembly and finishing operations. Agree which assemblies arrive completed, the remaining operations, tools, inspection points and final-release responsibility.' },
          { title: 'CKD: components for a broader local assembly scope', text: 'Completely knocked-down cooperation is structured around an agreed bill of materials and assembly boundary. Define component supply, local sourcing, process documentation, production testing and configuration control together.' },
        ],
      },
      {
        title: 'Define the cooperation package',
        intro: 'Build your quotation and production handover around four areas: hardware, configuration, assembly and ongoing technical support.',
        items: [
          { title: 'Hardware and supply boundary', text: 'Identify the meter, enclosure, keypad or CIU, communication option and packaging. Mark every item as supplied complete, supplied as an assembly, supplied as a component or sourced locally.' },
          { title: 'Branding and product configuration', text: 'Agree artwork, serial-number rules, meter labels, approved firmware/configuration versions, language and tariff requirements. Keep the released configuration traceable through samples and production batches.' },
          { title: 'Assembly and testing handover', text: 'Define work instructions, tools and fixtures, operator training, incoming checks, calibration arrangements, functional checks, traceability records and the final inspection plan.' },
          { title: 'Lifecycle and technical support', text: 'Agree engineering-change approval, spare-part needs, fault analysis, return handling and support escalation. Set responsibilities for firmware updates and any change requiring renewed product assessment.' },
        ],
      },
      {
        title: 'From approved sample to a repeatable production process',
        intro: 'Move from approved samples to local production with a clear assembly sequence, test plan and batch-release process.',
        items: [
          { title: '1. Freeze requirements and samples', text: 'Review the target specification, supply format and bill of materials. Approve reference samples and record the hardware, firmware, artwork and communication versions.' },
          { title: '2. Check incoming items and assemble', text: 'Define component and assembly acceptance checks, then document the local assembly sequence, workmanship criteria and traceability. Train the operators for the agreed operations.' },
          { title: '3. Verify metrology and functions', text: 'Set calibration and accuracy-test conditions appropriate to the meter and service. Check display, inputs/outputs, credit functions, communications and configured load-control or valve behaviour using the applicable model procedures.' },
          { title: '4. Review compliance and release the batch', text: 'Separate routine production checks from type testing and protocol certification. Confirm the applicable certificate/model/firmware scope, resolve nonconformities and retain the agreed inspection records before release.' },
        ],
      },
      {
        id: 'factory-quality-flow',
        title: 'Meter manufacturing quality flow: from order review to dispatch',
        intro: 'Our manufacturing workflow covers incoming material checks, circuit-board assembly and inspection, meter calibration and testing, aging, reinspection and final release.',
        items: [
          { title: '1. Review the order and plan production', text: 'Order review leads to the production order, material purchase requisitions and production scheduling. For OEM, SKD or CKD cooperation, define the model, configuration, supply boundary and inspection responsibilities before production.' },
          { title: '2. Check incoming materials', text: 'Incoming quality control (IQC) checks materials before warehouse acceptance. Accepted materials are issued against the production order; nonconforming items are returned to the supplier.' },
          { title: '3. Inspect the assembled circuit board', text: 'Surface mount technology (SMT), through-hole component insertion and soldering are followed by inspection and PCBA packaging. The PCBA outgoing quality control (OQC) check releases accepted boards to meter assembly and sends rejected batches for rework.' },
          { title: '4. Calibrate, test, age and reinspect', text: 'Assembled meters pass through calibration and testing, aging, reinspection, packaging and warehouse entry. Set the test methods, acceptance limits and aging conditions for the selected model.' },
          { title: '5. Complete final inspection before dispatch', text: 'Finished meters undergo a second OQC check before dispatch, following the earlier circuit-board inspection. Nonconforming batches return for rework before release.' },
          { title: '6. Support production and customer feedback', text: 'Customer feedback supports corrective actions and process improvement. Production support includes new-product introduction, engineering assistance, equipment maintenance and personnel training.' },
        ],
      },
      {
        id: 'factory-visit',
        title: 'Prepare a useful factory visit',
        intro: 'Review your target model, supply format and local assembly requirements with our team. A factory visit connects the production workflow with the practical needs of your project.',
        items: [
          { title: 'Workshop entry and ESD precautions', text: 'Prepare for workshop entry with antistatic garments and footwear, followed by the air-shower procedure. Follow the host’s instructions for electrostatic discharge (ESD) protection and dust control.' },
          { title: 'Review assembly, testing and handover', text: 'Walk through incoming and outgoing inspection, calibration, functional testing, aging and rework. Review the sampling plan, production records and division of work between CalinMeters and your local assembly team.' },
        ],
      },
    ],
    faqQuestions: ['What OEM, SKD and CKD supply formats does CalinMeters offer?', 'What information starts a local meter manufacturing quotation?', 'What documentation is needed for an OEM, SKD or CKD meter project?'],
    quoteTopic: 'OEM / SKD / CKD meter manufacturing cooperation',
  },
};

export const documentedCertificates = [
  { title: 'ISO 9001:2015 — Quality Management System', reference: '02819Q10880R2S', scope: 'R&D, manufacture and export sales of electronic energy, smart water and gas meters; software development.', validity: 'Validity: 4 Sep 2025–28 Aug 2028' },
  { title: 'ISO 14001:2015 — Environmental Management System', reference: '02824E12054R0S', scope: 'Environmental management for metering products and software development.', validity: 'Validity: 5 Sep 2024–4 Sep 2027' },
  { title: 'ISO 45001:2018 — Occupational Health and Safety Management System', reference: '02824S11937R0S', scope: 'Occupational health and safety management for metering products and software development.', validity: 'Validity: 5 Sep 2024–4 Sep 2027' },
  { title: 'DLMS UA compliance', reference: '3234', scope: 'CA368 series · Firmware 222101 · HDLC profile.', validity: 'Issued 13 Dec 2024' },
  { title: 'STS water meter', reference: 'STS-1649', scope: 'CA568 water meter · Firmware V1.0 · STS Edition 2.', validity: 'Issued 24 Feb 2025' },
  { title: 'STS gas meter', reference: 'STS-730', scope: 'CA768 keypad prepaid gas meter · V1.0.', validity: 'Issued 2 Feb 2018' },
];
