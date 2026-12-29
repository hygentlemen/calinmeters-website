import type { FrenchCategorySeoPage } from '@/data/locales/types';

export const frenchCategorySeoPages: Record<string, FrenchCategorySeoPage> = {
  'compteur-electricite-prepaye-sts': {
    slug: 'compteur-electricite-prepaye-sts',
    primaryKeyword: 'compteur électrique prépayé STS',
    title: 'Compteurs électriques prépayés STS CA168 et CA368',
    description:
      'CA168 monophasé ou CA368 triphasé ? Découvrez comment recharger par paiement mobile avec un jeton STS à 20 chiffres et choisir un clavier ou une CIU.',
    eyebrow: 'Comptage électrique prépayé',
    h1: 'Compteurs électriques prépayés STS monophasés et triphasés',
    directQuestion: 'Quel compteur choisir pour une recharge par paiement mobile ?',
    directAnswer:
      "Choisissez le CA168 pour un branchement monophasé ou le CA368 pour un branchement triphasé à quatre fils. Si le service de paiement mobile est relié au système de vente STS, le client reçoit un jeton à 20 chiffres à saisir sur le clavier du compteur ou sur un clavier séparé (CIU).",
    intro:
      "Le compteur accepte le jeton même hors ligne. Pour la télérelève par réseau mobile, choisissez le CA168-CS23 ou le CA368-WS23 avec module GPRS. Dans un coffret fermé, le CA168-S-NS06 sur rail DIN peut communiquer avec un clavier intérieur et transmettre les relevés à une passerelle LoRaWAN.",
    comparisonTitle: 'Quel compteur choisir pour chaque branchement ?',
    comparisonAnswer:
      "Pour la recharge locale au clavier, retenez le CA168-L01 en monophasé ou le CA368-WS21 en triphasé. Si le compteur est hors de portée, prévoyez une unité d’interface client (CIU) compatible. Sur le CA168-S-NS06, la CIU communique avec le compteur par M-Bus, courant porteur ou radio selon la configuration.",
    comparisonNote:
      'Pour choisir un modèle, indiquez la tension, le courant ou le rapport de transformation, le câblage, le lieu de pose et le réseau de communication souhaité.',
    selectionTitle: 'Comment choisir un compteur électrique prépayé STS',
    selectionSteps: [
      {
        title: 'Définir le raccordement électrique',
        text: "Confirmez le service monophasé ou triphasé, la tension nominale, la fréquence, le courant maximal et l'éventuel besoin d'un transformateur de courant externe.",
      },
      {
        title: 'Choisir un accès direct ou séparé',
        text: "Utilisez un clavier intégré lorsque le client peut atteindre le compteur. Prévoyez une unité d'interface client lorsque le compteur principal est à l'extérieur, fermé ou installé sur un poteau.",
      },
      {
        title: "Définir l'architecture de communication",
        text: 'Le fonctionnement STS autonome permet la saisie locale du jeton. Les options GPRS ou LoRaWAN ajoutent une communication distante selon le modèle et le réseau du projet.',
      },
      {
        title: 'Décrire la vente de crédit et l’intégration',
        text: "Précisez la plateforme de vente de crédit, la répartition des responsabilités de gestion des clés, les canaux de paiement et l'éventuelle API avec les systèmes existants.",
      },
      {
        title: 'Confirmer les exigences et le pilote',
        text: 'Listez les spécifications du service public, les documents de test, les exigences de destination et les contrôles représentatifs à réaliser pendant le pilote.',
      },
    ],
    workflowTitle: "Comment fonctionne la recharge d'électricité par jeton STS",
    workflowIntro:
      "STS signifie « Standard Transfer Specification ». Le système de vente génère un jeton de crédit pour un compteur précis. Vérifiez le numéro du compteur avant de payer et gardez le reçu jusqu’à la mise à jour du solde.",
    workflowSteps: [
      {
        title: '1. Enregistrer le compteur',
        text: "L'opérateur enregistre l'identité du compteur et la configuration requise dans le système de vente de crédit.",
      },
      {
        title: "2. Acheter le crédit d'électricité",
        text: 'Le client indique son numéro de compteur et règle le montant choisi auprès d’un point de vente ou par un service de paiement mobile intégré au système de vente.',
      },
      {
        title: '3. Générer le jeton',
        text: 'Le système de vente de crédit produit un jeton à 20 chiffres associé au compteur et à la transaction.',
      },
      {
        title: '4. Charger et consommer le crédit',
        text: "Le client saisit le jeton sur le compteur ou la CIU. Le compteur accepte le crédit valide et le déduit au fur et à mesure de la consommation d'électricité.",
      },
    ],
    quotationChecklist: [
      'Raccordement monophasé, triphasé ou avec transformateur de courant',
      'Tension nominale, fréquence et courant maximal ou rapport de transformation',
      "Câblage, coffret et emplacement d'installation",
      "Clavier intégré ou unité d'interface client séparée",
      'Fonctionnement STS autonome, GPRS, LoRaWAN, PLC ou autre communication requise',
      'Plateforme de vente de crédit, gestion des clés, canal de paiement et périmètre de l’API',
      "Quantité estimée, calendrier de déploiement et critères d'acceptation du pilote",
      'Spécifications du service public de destination et documents exigés',
    ],
    faqQuestions: [
      "Qu'est-ce qu'un compteur électrique prépayé STS ?",
      'Quand faut-il choisir un compteur électrique prépayé triphasé ?',
      'Quelle est la différence entre les modèles CA368 GPRS et STS autonome ?',
      'Quand faut-il choisir un compteur prépayé avec clavier séparé ?',
      'Un compteur prépayé doit-il utiliser une carte SIM ?',
      'Comment fonctionne un compteur prépayé à jeton ?',
      'Le paiement mobile recharge-t-il automatiquement le compteur STS ?',
    ],
    productIds: [
      'ca168-lorawan',
      'ca168-gprs',
      'ca168-sts',
      'ca368-gprs',
      'ca368-sts',
    ],
  },
  'compteur-eau-prepaye-sts': {
    slug: 'compteur-eau-prepaye-sts',
    primaryKeyword: "compteur d'eau prépayé STS",
    title: "Compteurs d’eau prépayés STS multijets et à ultrasons",
    description:
      "Comparez les compteurs CA568-R01 multijets et CA568-R22 à ultrasons selon le diamètre, le débit, le clavier séparé (CIU) et la télérelève LoRaWAN ou GPRS.",
    eyebrow: "Comptage d'eau prépayé",
    h1: "Compteurs d’eau prépayés STS CA568",
    directQuestion: 'Comment recharger un compteur d’eau installé dans un regard ?',
    directAnswer:
      "Saisissez le jeton STS à 20 chiffres sur un clavier séparé compatible (CIU) dans le logement. La CIU transmet le jeton au compteur par une liaison locale. Testez cette liaison avec le couvercle du regard fermé. Pour la télérelève, vérifiez séparément la couverture LoRaWAN ou mobile au niveau du compteur.",
    intro:
      "Pour les diamètres DN15 à DN25, comparez le CA568-R01 multijet et le CA568-R22 à ultrasons. Pour les DN32, DN40 et DN50, choisissez le CA568-R01 en laiton. Pour une plage de mesure R250, choisissez le CA568-R22.",
    buyerPaths: [
      {
        "id": "water_utility",
        "title": "Services d’eau et exploitants",
        "text": "Définissez les tarifs, ventes de crédit, comptes clients, relevés et rapprochements. Adaptez le compteur au débit, à la pression et à la qualité de l’eau. Prévoyez les règles de vanne, les intervalles de relève, le traitement des anomalies et le suivi de maintenance.",
        "action": "Étudier le comptage du réseau d’eau"
      },
      {
        "id": "community_water",
        "title": "Approvisionnement communautaire",
        "text": "Pour un réseau villageois ou partagé, identifiez les responsables des encaissements et de l’assistance client. Vérifiez les faibles débits, l’alimentation intermittente et l’accès au compteur. Définissez les règles de crédit et de vanne, la maintenance locale et le rapprochement quotidien des encaissements et crédits émis.",
        "action": "Préparer un projet communautaire"
      },
      {
        "id": "property_water",
        "title": "Résidences, domaines et campus",
        "text": "Distinguez les compteurs des occupants et les consommations communes. Prévoyez les relevés d’entrée et de sortie, les soldes de crédit, l’accès aux vannes et les visites de maintenance. Organisez la recharge, la relève et un historique vérifiable lors du changement d’occupant ou de compteur.",
        "action": "Étudier le comptage immobilier"
      },
      {
        "id": "water_integrator",
        "title": "Bureaux d’études et intégrateurs",
        "text": "Fournissez les données hydrauliques, plans de pose, exigences de vanne et interfaces de plateforme. Définissez l’association compteur-compte, les formats de relève, le rapprochement des paiements et crédits, la couverture radio et les essais de mise en service. Incluez les pièces de rechange et la documentation de maintenance.",
        "action": "Discuter de l’intégration du système"
      }
    ],
    comparisonTitle: 'Plastique, laiton ou ultrasonique : quel modèle choisir ?',
    comparisonAnswer:
      "Le CA568-R01 multijet existe en plastique ou en laiton avec une option de télérelève LoRaWAN. Le CA568-R22 à ultrasons mesure le débit sans pièce mobile et propose une liaison LoRaWAN ou GPRS. Pour LoRaWAN, prévoyez la couverture des passerelles. Pour le GPRS, vérifiez le réseau mobile au point de pose.",
    comparisonNote:
      'Pour choisir un modèle, indiquez le diamètre, la plage de débit, la pression, la température de l’eau, le plan de pose et les besoins de relève à distance.',
    operationGuide: {
      "title": "Vanne, maintenance et rapprochement pour le comptage prépayé de l’eau",
      "intro": "Définissez la procédure d’exploitation en même temps que le compteur. Distinguez la vanne de coupure liée au crédit du clapet anti-retour, puis vérifiez la recharge, le rétablissement du service, la maintenance et les transactions avec la configuration retenue.",
      "steps": [
        {
          "title": "1. Préciser la vanne et les conditions de l’eau",
          "text": "Adaptez la vanne au diamètre, à la pression, au débit et à la présence de sédiments. Le CA568-R01 comporte un clapet anti-retour. Précisez séparément le matériau de la vanne de coupure liée au crédit, notamment la céramique lorsque votre projet l’exige."
        },
        {
          "title": "2. Définir les règles de crédit et de service",
          "text": "Précisez les alertes de crédit faible, l’éventuel crédit de secours pris en charge, les conditions de fermeture et de réouverture et l’assistance client. Testez les jetons valides, refusés ou répétés et la perte de connexion selon les règles de service approuvées par l’exploitant."
        },
        {
          "title": "3. Prévoir l’accès et la maintenance",
          "text": "Choisissez un clavier accessible ou une CIU séparée et vérifiez la liaison sur le site. Organisez l’isolement, les contrôles de batterie et de vanne, les compteurs de rechange et l’accès des techniciens autorisés. Conservez les relevés finaux et les transferts de solde lors du remplacement."
        },
        {
          "title": "4. Rapprocher les événements avant le déploiement",
          "text": "Associez paiements, jetons émis, comptes compteurs et relevés horodatés. Suivez séparément les données retardées, les recharges échouées et les anomalies d’état de vanne. Fixez les périodes d’observation et critères d’acceptation, puis conservez les journaux et documents de remise du pilote."
        }
      ]
    },
    selectionTitle: "Comment choisir un compteur d'eau prépayé STS",
    selectionSteps: [
      {
        title: 'Définir les conditions hydrauliques',
        text: "Confirmez le diamètre nominal, les débits minimal et permanent prévus, la pression, la température et la qualité de l'eau ainsi que l'orientation de pose.",
      },
      {
        title: 'Choisir le principe de mesure',
        text: 'Les compteurs multijets utilisent un mécanisme de mesure mécanique. Le modèle ultrasonique ne comporte pas de pièce mobile de mesure et doit être évalué selon le profil de débit et le plan de maintenance.',
      },
      {
        title: 'Choisir le corps et l’accès client',
        text: "Précisez le corps en plastique ou en laiton, le clavier intégré ou la CIU, l'accès au regard de compteur et les besoins de vanne ou de retour d'eau.",
      },
      {
        title: 'Planifier la relève à distance',
        text: 'Définissez la fréquence LoRaWAN, la densité de compteurs, la position des passerelles, la liaison de collecte, les intervalles de relève et les fonctions distantes attendues, puis testez des sites représentatifs.',
      },
      {
        title: 'Confirmer les documents et le déploiement',
        text: "Listez les exigences de destination, la quantité, la formation à la pose, la mise en service et les critères d'acceptation du pilote avant le déploiement à grande échelle.",
      },
    ],
    workflowTitle: "Comment s'articulent le crédit STS et la relève à distance",
    workflowIntro:
      "Le prépaiement STS et la relève distante répondent à deux besoins distincts. Le jeton transfère le crédit au compteur enregistré ; LoRaWAN ou une autre couche de communication prise en charge peut transmettre les relevés et les commandes prévues au système de l'opérateur.",
    workflowSteps: [
      {
        title: '1. Configurer le compteur',
        text: "L'opérateur enregistre le compteur, les règles de tarification, le mode d'accès du client et les paramètres de communication retenus.",
      },
      {
        title: "2. Émettre le crédit d'eau",
        text: "Après l'achat du crédit, le système de vente génère un jeton à 20 chiffres pour le compteur enregistré.",
      },
      {
        title: '3. Saisir le jeton',
        text: "Le client charge le jeton sur le clavier du compteur ou sur la CIU selon l'installation.",
      },
      {
        title: '4. Relever et gérer à distance',
        text: 'Lorsque la configuration le prévoit, les passerelles et le système de gestion collectent les relevés et exécutent les fonctions de gestion à distance prises en charge.',
      },
    ],
    quotationChecklist: [
      'Diamètre et débits minimal, permanent et de surcharge attendus',
      "Pression, température et qualité de l'eau ainsi qu'orientation de pose",
      'Préférence pour un corps en plastique ou en laiton',
      'Principe de mesure multijet ou ultrasonique',
      'Vanne, retour d’eau et procédure de recharge du client',
      'Clavier intégré, CIU et accès au regard de compteur',
      'Fréquence LoRaWAN, densité de compteurs, passerelles et liaison de collecte',
      "Quantité, exigences de destination et critères d'acceptation du pilote",
    ],
    faqQuestions: [
      "Que préciser pour un compteur d’eau prépayé avec vanne en céramique ?",
      "Un compteur d’eau prépayé autonome ou à clavier séparé nécessite-t-il Internet en permanence ?",
      "Comment rapprocher les anomalies de vanne et de crédit d’un compteur d’eau ?",

      "Qu'est-ce qu'un compteur d'eau prépayé STS ?",
      "Quelle est la différence entre un compteur d'eau en laiton et en plastique ?",
      "Quelle est la différence entre un compteur d'eau multijet et ultrasonique ?",
      "Quelles informations fournir pour un devis de compteurs d'eau LoRaWAN ?",
      "Comment planifier la couverture LoRaWAN des compteurs d'eau ?",
      "Un compteur d'eau ultrasonique peut-il fonctionner sans CIU ?",
    ],
    productIds: [
      'water-multi-jet-plastic',
      'water-multi-jet-brass',
      'water-ultrasonic',
    ],
  },
};
