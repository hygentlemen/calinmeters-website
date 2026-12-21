import { site } from '@/lib/site';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  topic: string;
  items: FaqItem[];
}

export const faqCategories: FaqCategory[] = [
  {
    topic: 'Product Selection',
    items: [
      {
        "question": "What should I specify for a ceramic-valve prepaid water meter?",
        "answer": "Include the required valve material, pipe size, pressure, water conditions and credit-control rules in your inquiry. The CA568-R01 multi-jet range includes a non-return valve for back-flow protection. Specify the material of the credit-control valve separately, including ceramic construction when required, so the quotation covers the right valve configuration."
      },
      {
        "question": "Can a split or standalone prepaid water meter work without continuous internet?",
        "answer": "Yes. A meter can accept a valid STS token locally through its keypad or CIU while offline. A split installation puts the CIU in an accessible location, connected to the meter by the selected local link. Plan the vending and payment connection separately, and add a remote-reading network when the operator needs readings or control from the management platform."
      },
      {
        "question": "How should water-meter valve and credit exceptions be reconciled?",
        "answer": "Link the meter ID, customer account, payment reference, token record, balance, reading and valve event with timestamps. Distinguish a command being sent from a confirmed valve state where feedback is supported. Keep failed recharge, delayed readings and service-restoration exceptions in a review log. After a meter replacement, record the final reading, agreed credit transfer and new account mapping."
      },

      {
        question: 'What support is available for a solar mini-grid metering project?',
        answer: 'CalinMeters has a service provider in Nigeria and provides direct technical support from China headquarters. Headquarters responds within 2 hours during its working hours and within 12 hours outside working hours. On-site attendance and repairs follow the agreed service scope and the needs of the issue. Service-provider cooperation is being developed in other countries.',
      },
      {
        question: 'Are mini-grid meters kept in stock?',
        answer: 'Yes. CalinMeters maintains stock for solar mini-grid metering products. Share the meter configuration, communication option, quantity and delivery destination so the available batch and dispatch schedule can be confirmed for your order.',
      },
      {
        question: 'How does CalinMeters support programme-funded mini-grid procurement?',
        answer: 'Send the programme or tender specification, required documents, quantity and deadline. CalinMeters reviews the meter configuration and supporting documentation against the technical schedules, procurement rules and acceptance requirements of your project.',
      },
      {
        question: 'What OEM, SKD and CKD supply formats does CalinMeters offer?',
        answer: 'CalinMeters offers established manufacturing cooperation including complete OEM meters, SKD assemblies for local completion and CKD component supply for a broader local assembly scope. The cooperation package defines the model, bill of materials, branding, firmware, local operations, testing, training and production-release responsibilities.',
      },
      {
        question: 'What information starts a local meter manufacturing quotation?',
        answer: 'Send the target market and customer specification, preferred OEM, SKD or CKD format, expected volume, current assembly and test equipment, local-sourcing requirements, branding and firmware needs, and launch schedule. This allows the teams to agree the supply boundary, sample approval, tooling, training and acceptance plan.',
      },
      {
        question: 'What documentation is needed for an OEM, SKD or CKD meter project?',
        answer: 'Build the documentation package around the legal manufacturer, model, hardware, firmware, communication profile and assembly location. Include the required test reports, protocol documentation and destination-market approvals. Agree any additional assessment needed for changes to branding, manufacturing or product configuration as part of the project scope.',
      },
      {
        question: 'How should a water operator reconcile prepaid collections and consumption?',
        answer: 'Agree a workflow that links the customer account, meter ID, payment reference, issued credit and meter reading with timestamps. Review failed payments, repeated tokens, adjustments and replaced meters in a separate exception log. Reconcile collections and issued credit over the same period; purchased credit and measured consumption need not match within a single period because customers can carry a balance.',
      },
      {
        question: 'What should a community water project test before rollout?',
        answer: 'Test representative low and peak flows, available pressure, intermittent supply, meter-box conditions, token entry, low-credit behaviour, valve operation, reading coverage and payment exceptions. Agree the permitted water-service policy, customer assistance and maintenance access with the operator, then record the pilot observations against the acceptance criteria.',
      },
      {
        question: 'What should properties and integrators plan for water-meter maintenance?',
        answer: 'Record each meter location and account, provide access for reading and service, and define isolation, replacement and recommissioning responsibilities. Confirm battery configuration, valve checks and spare units for the selected model. On replacement, reconcile the final reading and credit balance, map the new meter and preserve an auditable handover record.',
      },
      {
        question: 'Which gas applications does CalinMeters serve?',
        answer: 'CalinMeters serves pipeline natural-gas networks, centralized residential gas supply and PAYG projects. Choose the gas composition, service pressure and flow range for the installation, then define prepaid billing, customer recharge and valve procedures with the gas operator. Include the required local approvals in the procurement specification.',
      },
      {
        question: 'What should a solar mini-grid operator confirm before selecting prepaid meters?',
        answer: 'Start with the number of sites and connections, phase, voltage, current and meter installation. Then define vending, payment reconciliation, key-management responsibilities, customer token entry and remote reading. Test the proposed meter, CIU and communication configuration together in a representative pilot, including interrupted connectivity and power restoration.',
      },
      {
        question: 'Which parts of an STS metering system need an internet connection?',
        answer: 'The meter accepts a valid STS token locally through its keypad or CIU, including while offline. Online payment, hosted vending, remote reading and reconciliation use the connections provided by the selected platform and communication network. Define these connections around how customers buy credit and how the operator manages the meters.',
      },
      {
        question: 'What should a buyer send for a utility tender or local manufacturing discussion?',
        answer: 'For a tender, send the reference, technical schedules, required documents, quantities and deadline so the proposed configuration can be reviewed clause by clause. CalinMeters offers OEM, SKD and CKD manufacturing cooperation. For a local factory project, describe the supply format, assembly and testing responsibilities, firmware and branding needs, and expected volume so the deliverables and applicable documentation can be defined in the project scope.',
      },
      {
        question: 'What is an STS prepaid water meter?',
        answer: 'An STS prepaid water meter loads purchased water credit from a secure 20-digit token. The customer enters the token on the meter keypad or a Customer Interface Unit, and the meter manages credit under the configured valve and tariff rules. Add LoRaWAN or another supported communication option to collect readings remotely.',
      },
      {
        question: 'What is the difference between brass and plastic water meters?',
        answer: 'Brass provides a metal meter body and is often specified where buyers prefer higher impact resistance. Plastic reduces body weight and can suit cost-sensitive standard installations. The correct choice still depends on water conditions, pipe size, installation environment, utility specifications, lifecycle plan, and the exact body configuration offered for the model.',
      },
      {
        question: 'Does a prepaid meter have to come with a SIM card?',
        answer: 'A standalone STS keypad meter accepts valid 20-digit tokens without a SIM card. Choose a cellular module with a SIM for direct remote connectivity, or use LoRaWAN with shared gateways. The vending and payment platform uses its own connection to issue and deliver credit.',
      },
      {
        question: 'What is an STS prepaid electricity meter?',
        answer: 'An STS prepaid electricity meter is a meter that uses the Standard Transfer Specification to accept secure 20-digit recharge tokens. It is commonly used by utilities, landlords, and property operators that need token-based credit control without requiring every meter to stay online.',
      },
      {
        question: 'When should a project use a three-phase prepaid electricity meter?',
        answer: 'Choose a three-phase meter for a commercial, industrial or utility connection supplied by three phases. Match the rated voltage and current to the service, or specify the CT ratio for transformer-operated metering. Then select the installation format, accuracy class and communication options required by the utility.',
      },
      {
        question: 'What is the difference between the CA368 GPRS and standalone STS models?',
        answer: 'Both CA368 models support STS 20-digit token prepayment for three-phase service connections. The CA368 GPRS model adds direct cellular communication for remote reading, monitoring, and meter management. The standalone CA368 STS model uses keypad token entry without requiring always-on remote communication, which is suitable when secure prepayment is needed but direct cellular management is not.',
      },
      {
        question: 'What information is needed for a CA368 three-phase meter quotation?',
        answer: 'Provide the nominal voltage, maximum current or CT ratio, installation and wiring requirement, GPRS or standalone communication preference, vending or API requirement, estimated quantity, target deployment conditions, and required destination-country standards or utility specifications.',
      },
      {
        question: 'Which prepaid meter is suitable for Africa utility projects?',
        answer: 'For many Africa utility and sub-metering projects, CalinMeters recommends STS prepaid electricity meters because 20-digit token recharge can work without continuous network coverage. Split keypad meters and CIUs are useful when the meter is installed outdoors, locked in a cabinet, or mounted on a pole. GPRS, DCU, or LoRaWAN options can be added when remote reading or AMI management is required.',
      },
      {
        question: 'What information should a utility provide when requesting prepaid meters for Africa?',
        answer: 'The utility should provide the service type and maximum current, single-phase or three-phase requirement, installation method, built-in or split keypad preference, STS vending and payment workflow, remote communication requirement, destination-country standards or type approvals, estimated quantity, and pilot conditions. These details allow Shenzhen Calinmeter Co., Ltd. to match the meter, CIU, communication device, and vending integration to the project.',
      },
      {
        question: 'What compliance information is needed for an Africa prepaid meter project?',
        answer: 'Send the national standards, utility specifications, type approvals, accuracy class, enclosure rating and test-report requirements for the destination country. CalinMeters uses these requirements to review the proposed meter configuration and prepare the applicable documentation for your procurement process.',
      },
      {
        question: 'Which meter types are suitable for Southeast Asia smart metering projects?',
        answer: 'For Southeast Asia projects, CalinMeters usually selects the meter according to building density, communication coverage, and utility workflow. LoRaWAN smart water meters are useful for communities and municipal service areas with many meters in one area. STS prepaid electricity meters are practical for token-based credit control, and prepaid gas meters with LoRaWAN are suitable where valve control and remote reading are required.',
      },
      {
        question: 'How should a utility choose a prepaid gas meter?',
        answer: 'Match the meter to the gas type, flow range, service pressure and installation environment. The CA768-K02 offers STS token prepayment, credit alerts and optional LoRaWAN communication. Select the recharge method and remote-reading network, then agree valve operation and commissioning tests with the gas operator under the applicable local requirements.',
      },
      {
        question: 'Why use LoRaWAN for a prepaid gas meter project?',
        answer: 'LoRaWAN is useful when many gas meters are installed in one service area and the operator needs remote reading without a cellular subscription in every meter. Practical coverage depends on building materials, meter location, gateway placement, terrain, and local radio conditions, so the network should be validated with a site survey and pilot.',
      },
      {
        question: 'What information is needed for a prepaid gas meter quotation?',
        answer: 'Provide the gas type and service conditions, required meter size and flow range, installation orientation and environment, valve and STS prepayment requirements, keypad or customer interface requirement, LoRaWAN network and gateway plan, estimated quantity, destination country, required utility specifications or approvals, and pilot acceptance conditions.',
      },
      {
        question: 'What is the expected battery lifetime for Calin meters?',
        answer: 'The CA568-R22 ultrasonic water meter uses two ER26500 cells with 19000 mAh total capacity and a battery-life specification of up to 10 years. Reporting intervals, radio coverage, valve activity and temperature affect service life. Set the reporting schedule and battery replacement plan for the conditions at your installation.',
      },
    ],
  },
  {
    topic: 'Technical Specifications',
    items: [
      {
        question: 'What is the difference between LoRa and LoRaWAN?',
        answer: 'LoRa is the radio modulation used for long-range, low-power links. LoRaWAN is the network protocol that connects LoRa devices, gateways and network servers. Plan coverage and gateway capacity around the radio frequency, message size, reporting interval, local duty-cycle rules and site conditions.',
      },
      {
        question: 'What causes signal noise in PLC communication?',
        answer: 'PLC (Power Line Communication) performance can be affected by motors, switching power supplies, impedance changes, aging wiring, signal reflection and other electrical noise. The project should test the actual network. LoRaWAN may be evaluated as an alternative where a radio network is practical, but its coverage must also be validated through a site survey and pilot.',
      },
      {
        question: 'How many meters can be managed by one gateway?',
        answer: 'Size the gateway network from the number of meters, message size, reporting interval and radio channel plan. Local duty-cycle rules, spreading factors, buildings, terrain and gateway placement determine practical capacity and coverage. A site survey and representative pilot establish the gateway quantity for your deployment.',
      },
      {
        question: 'When should a utility choose LoRaWAN instead of GPRS for smart meters?',
        answer: 'LoRaWAN is often preferred when a project has many meters in one service area and wants lower communication operating cost without a SIM card in every meter. GPRS is useful when cellular coverage is available and each meter needs direct wide-area connectivity.',
      },
      {
        question: 'Which CalinMeters water meter is best for a LoRaWAN AMI project?',
        answer: 'For LoRaWAN AMI water projects, plastic multi-jet meters are usually chosen for cost-sensitive residential rollouts, brass multi-jet meters are better for tougher installation environments, and ultrasonic water meters are preferred when long-term measurement stability and no moving parts are more important than the lowest upfront cost.',
      },
      {
        question: 'What is the difference between multi-jet and ultrasonic prepaid water meters?',
        answer: 'Multi-jet meters use a mechanical measuring mechanism. The CA568-R01 range offers plastic bodies in DN15-DN25 and brass bodies up to DN50, with R80 or R100 configurations. The CA568-R22 ultrasonic model has no moving measuring parts and an R250 range ratio. Select the size and measuring principle for your flow range, water conditions and maintenance plan, then choose the communication and customer interface.',
      },
      {
        question: 'What information is needed for a LoRaWAN smart water meter quotation?',
        answer: 'Provide the pipe size, expected flow range, water quality and temperature, installation orientation, plastic or brass body preference, multi-jet or ultrasonic preference, valve and STS prepayment requirement, keypad or CIU requirement, communication method, estimated meter density, gateway or backhaul plan, quantity, and required destination-country standards or utility specifications.',
      },
      {
        question: 'How should a utility plan LoRaWAN coverage for smart water meters?',
        answer: 'Survey the meter locations and plan gateways around building materials, terrain, meter boxes, underground installations, radio interference and backhaul access. Test representative locations in a pilot to set the gateway quantity and rollout plan.',
      },
      {
        question: 'How is the gateway powered?',
        answer: 'The gateway uses grid power. Include a suitable power connection at each planned gateway location.',
      },
    ],
  },
  {
    topic: 'STS Tokens & Vending',
    items: [
      {
        question: 'How does a token based prepaid meter work?',
        answer: 'A token based prepaid meter uses STS security to load credit before consumption. The operator registers the meter in a vending system, the customer buys credit, the system generates a secure 20-digit token, and the customer enters that token on the meter keypad or CIU. Remote recharge can also be supported when the project uses GPRS, LoRaWAN, or AMI integration.',
      },
      {
        question: 'When should a utility choose a split keypad prepaid meter?',
        answer: 'A split keypad prepaid meter is useful when the main meter is installed outdoors, locked in a cabinet, mounted on a pole, or placed where the customer should not access the wiring compartment. The CIU gives the customer an indoor keypad for token entry, balance checking, and consumption information while the main meter remains protected.',
      },
      {
        question: 'Do prepaid meter tokens have an expiry date?',
        answer: 'A token must match the meter and its current vending-key configuration; token sequence and key updates also affect acceptance. For a rejected or lost token, contact the utility or vending operator with the transaction reference so they can check the recharge for that meter.',
      },
      {
        question: 'How does the vending system work?',
        answer: 'A vending system registers meters, records credit sales and generates recharge tokens. Customers receive the token through the selected sales or payment channel and enter it at the meter or CIU. Platform options can include browser access, mobile-money integration and API connections; define the payment channels and remote-loading functions needed for your project.',
      },
      {
        question: 'Do you provide the management system or can we use our own?',
        answer: 'Discuss a CalinMeters vending option or integration with your existing platform. Share the API operations, payment channels and meter functions you need so we can define the interfaces, key management and security responsibilities for your system.',
      },
      {
        question: 'Where do I log in to an STS prepayment vending system?',
        answer: 'Use the sign-in link from the utility or operator that issued your vending account. Ask its administrator to restore access if you cannot sign in. To top up your own meter, buy credit through the payment channel your provider uses, then enter the 20-digit token on the meter keypad or paired CIU. Keep your password and full token private.',
      },
      {
        question: 'Can CalinMeters integrate with a third-party payment or vending platform?',
        answer: 'We review third-party payment and vending interfaces as part of the project design. Send the platform name, API documentation, authentication method, required meter operations and token-delivery workflow. These details define the integration scope and the tests needed to connect your payment, vending and metering systems.',
      },
      {
        question: 'Can STS prepaid meters work with mobile money in Africa?',
        answer: 'Yes. After the customer pays by mobile money, the integrated payment platform requests a 20-digit STS token from the vending system. The customer enters the token on the meter or its paired CIU, even when the meter is offline. Automatic remote loading also requires a compatible meter and a working communication link.',
      },
    ],
  },
  {
    topic: 'Commercial Terms',
    items: [
      {
        question: 'What are your payment terms?',
        answer: 'Your quotation sets out the deposit, balance payment, shipment and batch-delivery terms for the order. Send the quantity and delivery schedule so we can prepare the commercial proposal.',
      },
      {
        question: 'What is your warranty policy?',
        answer: 'The warranty terms for your selected product and configuration are included in the sales proposal and contract. They set out the coverage period, start date, service procedure, exclusions and replacement arrangements. Include any project-specific warranty or spare-unit requirements with your inquiry.',
      },
      {
        question: 'Can you share the price list?',
        answer: `Please contact us directly at ${site.email} or via WhatsApp/WeChat at +8613713788753 and we will send a quote as soon as possible.`,
      },
    ],
  },
  {
    topic: 'CIU & DCU',
    items: [
      {
        question: 'What is a CIU (Customer Interface Unit)?',
        answer: 'A CIU is an extension keypad for the meter, especially for meters without a built-in keypad like DIN rail meters. These meters are usually locked and mounted on poles for better communication with the gateway and for theft prevention. The CIU allows users to conveniently enter tokens and check balances.',
      },
      {
        question: 'What is a DCU (Data Concentrator Unit)?',
        answer: 'A DCU collects data from a group of meters and transfers it to the back-end system. It suits clustered installations, such as a village or housing estate, where meters can share a communication path to the management platform.',
      },
      {
        question: 'What equipment is needed for an AMI metering solution?',
        answer: 'A typical AMI metering solution includes smart prepaid meters, CIUs when users need a separate keypad or display, DCUs or LoRaWAN gateways for data collection, and a back-end vending or meter management platform for token, reading, and device operations.',
      },
      {
        question: 'Can ultrasonic meters work without a CIU?',
        answer: 'Yes. The CA568-R22 ultrasonic meter has an integrated keypad for local token entry. Add a separate CIU when the meter is outdoors or inside a protected box so customers can recharge and view information from an accessible location.',
      },
    ],
  },
  {
    topic: 'Product Reliability',
    items: [
      {
        question: 'What are the advantages of ultrasonic water metering?',
        answer: 'Ultrasonic meters measure water flow without moving measuring parts. The CalinMeters CA568-R22 combines this principle with an R250 range ratio, STS token recharge and remote-reading options. For rollout, test flow performance, communication and valve operation under the water and installation conditions of your project.',
      },
    ],
  },
];

export const allFaqItems = faqCategories.flatMap((category) => category.items);

export function getFaqItemsByQuestions(questions: string[]) {
  return questions.flatMap((question) => {
    const item = allFaqItems.find((candidate) => candidate.question === question);
    return item ? [item] : [];
  });
}
