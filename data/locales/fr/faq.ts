import type { FaqItem } from '@/data/faq';

export interface FrenchFaqTranslation extends FaqItem {
  sourceQuestion: string;
}

export const frenchFaqTranslations = [
  {
    sourceQuestion: 'What is an STS prepaid electricity meter?',
    question: "Qu'est-ce qu'un compteur électrique prépayé STS ?",
    answer:
      "Un compteur électrique prépayé STS utilise la spécification Standard Transfer Specification pour accepter des jetons sécurisés de recharge à 20 chiffres. Ce fonctionnement convient notamment aux services publics, bailleurs et gestionnaires immobiliers qui souhaitent contrôler le crédit par jeton sans maintenir chaque compteur connecté en permanence.",
  },
  {
    sourceQuestion: 'When should a project use a three-phase prepaid electricity meter?',
    question: 'Quand faut-il choisir un compteur électrique prépayé triphasé ?',
    answer:
      "Choisissez un compteur triphasé pour un raccordement commercial, industriel ou de service public alimenté en trois phases. Adaptez la tension et le courant au raccordement, ou précisez le rapport des transformateurs de courant pour un comptage indirect. Sélectionnez ensuite le mode de pose, la classe de précision et la communication demandés par le service public.",
  },
  {
    sourceQuestion: 'What is the difference between the CA368 GPRS and standalone STS models?',
    question: 'Quelle est la différence entre les modèles CA368 GPRS et STS autonome ?',
    answer:
      "Les deux modèles CA368 prennent en charge le prépaiement STS par jeton à 20 chiffres pour les raccordements triphasés. Le modèle CA368 GPRS ajoute une communication cellulaire directe pour la relève, le suivi et la gestion à distance. Le CA368 STS autonome utilise la saisie du jeton au clavier sans exiger de communication distante permanente.",
  },
  {
    sourceQuestion: 'When should a utility choose a split keypad prepaid meter?',
    question: 'Quand faut-il choisir un compteur prépayé avec clavier séparé ?',
    answer:
      "Une configuration avec clavier séparé est utile lorsque le compteur principal est installé à l'extérieur, dans un coffret fermé, sur un poteau ou dans un emplacement où le client ne doit pas accéder au câblage. L'unité d'interface client (CIU) fournit alors un clavier intérieur pour saisir les jetons et consulter les informations disponibles.",
  },
  {
    sourceQuestion: 'Does a prepaid meter have to come with a SIM card?',
    question: 'Un compteur prépayé doit-il utiliser une carte SIM ?',
    answer:
      "Un compteur STS autonome à clavier accepte les jetons valides à 20 chiffres sans carte SIM. Choisissez un module cellulaire avec SIM pour une connexion distante directe, ou LoRaWAN avec des passerelles partagées. La plateforme de vente et de paiement utilise sa propre connexion pour émettre et transmettre le crédit.",
  },
  {
    sourceQuestion: 'Can STS prepaid meters work with mobile money in Africa?',
    question: 'Comment recharger un compteur STS par paiement mobile ?',
    answer:
      "Le client indique son numéro de compteur et paie par mobile money. Une fois le paiement confirmé, la plateforme intégrée au système de vente demande un jeton STS à 20 chiffres. Le client le saisit sur le clavier du compteur ou sur la CIU. Le compteur peut accepter ce jeton hors ligne. Pour une recharge automatique à distance, il faut aussi un compteur compatible et une liaison active.",
  },
  {
    sourceQuestion: 'How does a token based prepaid meter work?',
    question: 'Comment fonctionne un compteur prépayé à jeton ?',
    answer:
      "L'opérateur enregistre le compteur dans un système de vente de crédit. Après l'achat du crédit, le système génère un jeton STS sécurisé à 20 chiffres que le client saisit sur le compteur ou sur la CIU. Une architecture GPRS, LoRaWAN ou AMI peut ajouter des fonctions distantes lorsque le projet les prévoit.",
  },
  {
    sourceQuestion: 'What is an STS prepaid water meter?',
    question: "Qu'est-ce qu'un compteur d'eau prépayé STS ?",
    answer:
      "Un compteur d'eau prépayé STS charge le crédit acheté à partir d’un jeton sécurisé à 20 chiffres. Le client saisit le jeton sur le clavier du compteur ou sur une CIU. Le compteur gère ensuite le crédit selon les règles de vanne et de tarification configurées. Ajoutez LoRaWAN ou une autre communication prise en charge pour la relève à distance.",
  },
  {
    sourceQuestion: 'What is the difference between brass and plastic water meters?',
    question: "Quelle est la différence entre un compteur d'eau en laiton et en plastique ?",
    answer:
      "Le laiton offre un corps métallique et peut être retenu lorsque le projet privilégie une meilleure résistance aux chocs. Le plastique réduit le poids du corps et peut convenir aux installations standard sensibles au coût. Le choix dépend aussi des conditions de l'eau, du diamètre, du lieu de pose, des spécifications du service public, du plan de maintenance et de la configuration proposée.",
  },
  {
    sourceQuestion: 'What is the difference between multi-jet and ultrasonic prepaid water meters?',
    question: "Quelle est la différence entre un compteur d'eau multijet et ultrasonique ?",
    answer:
      "Les compteurs multijets utilisent un mécanisme de mesure mécanique. La gamme CA568-R01 propose des corps en plastique DN15-DN25 et en laiton jusqu’au DN50, en configurations R80 ou R100. Le CA568-R22 ultrasonique mesure sans pièce mobile avec un rapport de plage R250. Choisissez le diamètre et le principe de mesure selon le débit, les conditions de l’eau et la maintenance, puis sélectionnez la communication et l’interface client.",
  },
  {
    sourceQuestion: 'What information is needed for a LoRaWAN smart water meter quotation?',
    question: "Quelles informations fournir pour un devis de compteurs d'eau LoRaWAN ?",
    answer:
      "Indiquez le diamètre, la plage de débit, la qualité et la température de l'eau, l'orientation de pose, le matériau du corps, le principe multijet ou ultrasonique, les besoins de vanne et de prépaiement STS, l'accès par clavier ou CIU, la communication, la densité de compteurs, le plan de passerelles et de liaison de collecte, la quantité et les exigences du service public de destination.",
  },
  {
    sourceQuestion: 'How should a utility plan LoRaWAN coverage for smart water meters?',
    question: "Comment planifier la couverture LoRaWAN des compteurs d'eau ?",
    answer:
      "Étudiez les emplacements des compteurs et positionnez les passerelles selon les bâtiments, le relief, les regards, les installations enterrées, les interférences et la liaison de collecte. Testez des emplacements représentatifs pendant un pilote pour fixer le nombre de passerelles et le plan de déploiement.",
  },
  {
    sourceQuestion: 'Can ultrasonic meters work without a CIU?',
    question: "Un compteur d'eau ultrasonique peut-il fonctionner sans CIU ?",
    answer:
      "Oui. Le CA568-R22 ultrasonique possède un clavier intégré pour saisir les jetons. Ajoutez une CIU séparée lorsque le compteur est à l’extérieur ou dans un coffret protégé afin que le client puisse recharger et consulter les informations depuis un endroit accessible.",
  },
  {
    "sourceQuestion": "What should I specify for a ceramic-valve prepaid water meter?",
    "question": "Que préciser pour un compteur d’eau prépayé avec vanne en céramique ?",
    "answer": "Indiquez le matériau de vanne demandé, le diamètre, la pression, les conditions de l’eau et les règles de crédit. La gamme multijet CA568-R01 comporte un clapet anti-retour. Précisez séparément le matériau de la vanne de coupure liée au crédit, notamment la céramique lorsqu’elle est requise, pour définir la configuration du devis."
  },
  {
    "sourceQuestion": "Can a split or standalone prepaid water meter work without continuous internet?",
    "question": "Un compteur d’eau prépayé autonome ou à clavier séparé nécessite-t-il Internet en permanence ?",
    "answer": "Non. Le compteur accepte un jeton STS valide localement, au clavier ou par CIU, même hors ligne. Une installation séparée place la CIU dans un endroit accessible et la relie au compteur par la liaison locale choisie. Prévoyez la connexion de la vente de crédit et des paiements, puis ajoutez un réseau de relève distante selon les besoins de l’exploitant."
  },
  {
    "sourceQuestion": "How should water-meter valve and credit exceptions be reconciled?",
    "question": "Comment rapprocher les anomalies de vanne et de crédit d’un compteur d’eau ?",
    "answer": "Associez les identifiants du compteur et du compte client, la référence du paiement, le jeton, le solde, le relevé et l’événement de vanne avec leurs horodatages. Distinguez l’envoi d’une commande du retour d’état de la vanne, lorsque ce retour est disponible. Consignez les recharges échouées, relevés retardés et anomalies de rétablissement du service. Lors du remplacement, enregistrez le relevé final, le transfert de crédit convenu et le nouveau compteur."
  },
] satisfies FrenchFaqTranslation[];

export const frenchFaqItems: FaqItem[] = frenchFaqTranslations.map(
  (translation) => ({
    question: translation.question,
    answer: translation.answer,
  }),
);

export function getFrenchFaqItemsByQuestions(questions: string[]) {
  return questions.flatMap((question) => {
    const item = frenchFaqItems.find((candidate) => candidate.question === question);
    return item ? [item] : [];
  });
}
