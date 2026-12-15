/**
 * Textes légaux d'Aplomb (projet de démonstration). Format simple :
 * ligne « **Titre** » = intertitre, ligne « - … » = puce, ligne vide = nouveau paragraphe.
 * Brouillons inspirés de la structure des pages légales de grands sites du secteur,
 * rédigés pour ce projet. À faire relire avant publication.
 */
export const MISE_A_JOUR = '12 décembre 2026';

export interface Hebergeur { nom: string; adresse: string; contact: string }

export const HEBERGEUR_VERCEL: Hebergeur = {
  nom: 'Vercel Inc.',
  adresse: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
  contact: 'vercel.com',
};

export const HEBERGEUR_LOVABLE: Hebergeur = {
  nom: 'Lovable Labs Incorporated',
  adresse: 'adresse postale et téléphone à compléter avant publication',
  contact: 'lovable.dev',
};

export function textesLegaux(h: Hebergeur, email: string) {
  return {
    'mentions-legales': `**Mentions légales**
Dernière mise à jour : ${MISE_A_JOUR}.

Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN), les informations suivantes sont portées à la connaissance des visiteurs du site Aplomb.

**1. Éditeur du site**
Le site Aplomb est un projet de démonstration (portfolio), édité à titre non professionnel par Julian Besnard, personne physique, domicilié à Rennes (France).
Aucune activité commerciale n'est exercée par l'intermédiaire de ce site : l'éditeur n'est donc pas immatriculé au registre du commerce ni au répertoire des métiers pour ce projet.
Contact : ${email}.
Conformément à l'article 6, III, 2 de la LCEN, l'éditeur, agissant à titre non professionnel, a communiqué ses coordonnées postales et téléphoniques à l'hébergeur indiqué ci-dessous.

**2. Directeur de la publication**
Julian Besnard.

**3. Hébergeur**
${h.nom}
Adresse : ${h.adresse}.
Site : ${h.contact}.

**4. Nature du projet**
Aplomb présente un logiciel imaginé pour les artisans : prise de notes de chantier, préparation des devis et des factures.
Kevin Ortizon est un artisan fictif. Les clients, les chantiers, les prix, les devis et les factures affichés sont des exemples inventés. Aucun service commercial n'est proposé à ce jour et aucun abonnement ne peut être souscrit.

**5. Accès au site**
Le site est accessible gratuitement, sans inscription, à toute personne disposant d'un accès à internet. Les frais de connexion et d'équipement restent à la charge du visiteur.
L'éditeur s'efforce de maintenir le site accessible en permanence, sans obligation de résultat. Il peut l'interrompre, notamment pour maintenance ou mise à jour, sans préavis ni indemnité.

**6. Propriété intellectuelle**
La structure du site, les textes, les maquettes, le plan animé, le logo et l'ensemble des éléments graphiques sont la création de l'éditeur et sont protégés par le Code de la propriété intellectuelle.
Toute reproduction, représentation, adaptation ou diffusion, totale ou partielle, sans autorisation écrite préalable de l'éditeur est interdite, sauf courte citation mentionnant la source.
Le nom « Aplomb » est utilisé pour ce projet de démonstration ; l'éditeur ne revendique aucun droit de marque sur ce nom.
Le site utilise les polices IBM Plex, distribuées sous licence SIL Open Font License. Les marques et noms de tiers éventuellement cités appartiennent à leurs propriétaires respectifs.

**7. Liens hypertextes**
Le site peut contenir des liens vers d'autres sites. L'éditeur n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu.
Tout lien vers le site Aplomb est autorisé, à condition de ne pas l'afficher à l'intérieur d'un autre site (cadre, iframe) et de ne pas laisser croire à un partenariat qui n'existe pas.

**8. Responsabilité**
Les informations du site sont fournies à titre indicatif. L'éditeur ne peut être tenu responsable d'une erreur, d'une omission ou d'une indisponibilité, ni des conséquences d'un usage des informations du site pour une décision réelle.

**9. Données personnelles et cookies**
Le traitement des données personnelles et l'usage des traceurs sont décrits dans la page Confidentialité.

**10. Signaler un contenu**
Pour signaler un contenu que vous estimez illicite, écrivez à ${email} en indiquant : la date du signalement, vos nom et coordonnées, l'adresse de la page concernée, la description du contenu et les motifs pour lesquels il devrait être retiré.
Un signalement abusif, fait en sachant que l'information est inexacte, peut engager la responsabilité de son auteur.

**11. Crédits**
Conception, rédaction et réalisation : Julian Besnard.`,

    cgu: `**Conditions générales d'utilisation**
Dernière mise à jour : ${MISE_A_JOUR}.

**1. Objet et acceptation**
Les présentes conditions générales d'utilisation (CGU) encadrent l'accès au site Aplomb et son utilisation.
En naviguant sur le site, vous acceptez ces CGU sans réserve. Si vous ne les acceptez pas, nous vous invitons à ne pas utiliser le site.

**2. Définitions**
- « Site » : le site Aplomb, ses pages publiques et son espace de démonstration.
- « Éditeur » : Julian Besnard, identifié dans les mentions légales.
- « Utilisateur » : toute personne qui consulte ou utilise le Site.
- « Espace de démonstration » : les écrans de l'application (chantiers, capture, devis, factures, clients, réglages) remplis de données inventées.

**3. Présentation du site**
Aplomb est un projet de démonstration qui présente un logiciel imaginé pour les artisans : prise de notes de chantier, préparation de devis, puis de factures.
Le Site montre un fonctionnement possible. Il ne constitue pas un service commercial et ne permet de souscrire à aucune offre.

**4. Accès au site**
Le Site est accessible gratuitement, sans inscription, avec un navigateur à jour. Les frais d'accès à internet restent à la charge de l'Utilisateur.
L'Éditeur peut modifier, suspendre ou retirer tout ou partie du Site à tout moment, sans préavis et sans que sa responsabilité puisse être engagée.

**5. Espace de démonstration et connexion**
L'écran de connexion est une démonstration : il ne crée aucun compte réel et n'enregistre aucun identifiant. N'y saisissez pas de vrais identifiants, ni un mot de passe que vous utilisez ailleurs.
Les données de l'Espace de démonstration sont des exemples. Les modifications que vous y faites restent dans votre navigateur et disparaissent à la fermeture de l'onglet.

**6. Calculateur**
Le calculateur donne une estimation indicative, à partir de vos chiffres et d'hypothèses affichées, calculée dans votre navigateur. Il compte uniquement le temps consacré aux tâches qu'Aplomb prend en charge (notes de chantier, devis, factures), pas l'ensemble de votre gestion administrative.
Le résultat ne constitue ni une promesse ni une garantie de gain.

**7. Documents d'exemple**
Les devis, factures et fichiers (PDF, CSV) produits dans l'Espace de démonstration portent la mention « Document d'exemple, sans valeur ». Ils n'ont aucune valeur commerciale, comptable ou juridique et ne doivent pas être utilisés comme de vrais documents.
Le taux de TVA, la numérotation et les mentions obligatoires d'un vrai devis ou d'une vraie facture ne sont pas traités par la démonstration.

**8. Engagements de l'utilisateur**
L'Utilisateur s'engage à utiliser le Site de façon loyale. Il est notamment interdit :
- de tenter d'accéder de manière non autorisée au Site ou à ses systèmes, ou d'en perturber le fonctionnement ;
- d'extraire le contenu du Site de manière automatisée ou massive ;
- de reproduire ou de réutiliser le Site, ses textes ou son graphisme sans autorisation ;
- d'utiliser les documents d'exemple pour tromper un tiers.

**9. Pas de conseil**
Le contenu du Site ne constitue pas un conseil juridique, comptable, fiscal ou professionnel. Avant d'émettre un devis ou une facture réels, vérifiez les règles applicables à votre activité, au besoin auprès d'un professionnel.

**10. Responsabilité**
L'Éditeur s'efforce d'assurer l'exactitude du Site, sans obligation de résultat. Il ne garantit ni sa disponibilité continue ni l'absence d'erreurs.
Sa responsabilité ne peut être engagée pour un dommage résultant d'une interruption du Site, d'un usage non conforme aux présentes CGU ou de l'utilisation des informations du Site pour une décision réelle.

**11. Liens hypertextes**
Les liens vers des sites tiers sont fournis pour votre commodité. L'Éditeur n'est pas responsable de leur contenu ni de leurs pratiques.

**12. Propriété intellectuelle**
Le Site et ses éléments sont protégés (voir les mentions légales). L'utilisation du Site ne vous confère aucun droit sur ses contenus, son nom ou son logo.

**13. Données personnelles**
Le traitement de vos données est décrit dans la page Confidentialité.

**14. Signalement**
Pour signaler un problème technique ou un contenu illicite, écrivez à ${email}.

**15. Dispositions diverses**
Si une clause des présentes CGU était jugée nulle, les autres clauses resteraient applicables. Le fait de ne pas se prévaloir d'une clause ne vaut pas renonciation à s'en prévaloir plus tard.

**16. Modification des CGU**
Les CGU peuvent évoluer. La version en vigueur est celle publiée sur cette page, avec sa date de mise à jour.

**17. Droit applicable et litiges**
Les présentes CGU sont régies par le droit français. En cas de différend, l'Utilisateur est invité à contacter d'abord l'Éditeur à ${email} pour rechercher une solution amiable. À défaut, les juridictions françaises compétentes seront saisies.`,

    confidentialite: `**Politique de confidentialité**
Dernière mise à jour : ${MISE_A_JOUR}.

**En bref**
Le site ne vous demande aucune donnée personnelle pour fonctionner. Il n'utilise ni outil de mesure d'audience, ni publicité, ni cookie de suivi.
Les seules données personnelles traitées sont les journaux techniques de l'hébergeur et, si vous nous écrivez, votre message.

**1. Responsable du traitement**
Julian Besnard, éditeur du site, Rennes (France).
Contact : ${email}.

**2. Champ d'application**
Cette politique s'applique au site Aplomb : pages publiques, calculateur, page de démonstration, écran de connexion et espace de démonstration. Elle est établie conformément au règlement (UE) 2016/679 (RGPD) et à la loi n° 78-17 du 6 janvier 1978 « Informatique et Libertés ».

**3. Quelles données ?**
- Journaux techniques : adresse IP, date et heure, page demandée, navigateur. Ils sont enregistrés automatiquement par l'hébergeur à chaque visite, comme sur tout site.
- Messages : si vous écrivez à ${email}, votre adresse e-mail et le contenu de votre message.
- Calculateur et espace de démonstration : les valeurs que vous saisissez sont traitées dans votre navigateur et ne sont jamais envoyées à l'éditeur.
- Dictée vocale : si vous utilisez le bouton « Dicter la note », votre navigateur transcrit votre voix avec son propre service de reconnaissance vocale (par exemple celui de Google ou d'Apple), qui peut traiter l'audio sur ses serveurs. Aplomb ne reçoit ni n'enregistre l'audio ; seul le texte apparaît dans la note, dans votre navigateur.
- Écran de connexion : il est fictif ; rien de ce que vous y tapez n'est enregistré ni transmis.
Aucune donnée sensible n'est collectée.

**4. Pourquoi et sur quelle base ?**
- Assurer la sécurité et le bon fonctionnement du site (journaux techniques) : intérêt légitime de l'éditeur et de l'hébergeur.
- Répondre à vos messages : intérêt légitime de l'éditeur à traiter les demandes qui lui sont adressées.
Vos données ne servent à aucune prospection commerciale et ne font l'objet d'aucune décision automatisée ni d'aucun profilage.

**5. Qui reçoit les données ?**
- L'éditeur, pour les messages qui lui sont adressés.
- L'hébergeur du site, ${h.nom}, pour les journaux techniques.
- Le fournisseur de la messagerie de l'éditeur, pour les messages reçus.
Vos données ne sont ni vendues, ni louées, ni cédées.

**6. Transferts hors de l'Union européenne**
Les journaux techniques peuvent être traités hors de l'Union européenne par l'hébergeur (${h.nom}, ${h.adresse}) ou par ses prestataires. Le cas échéant, ces transferts sont encadrés par les garanties proposées par l'hébergeur, telles que les clauses contractuelles types de la Commission européenne ou le cadre de protection des données UE–États-Unis lorsqu'il y adhère.

**7. Combien de temps ?**
- Journaux techniques : selon la durée fixée par l'hébergeur pour la sécurité de son service.
- Messages : le temps de traiter votre demande, puis au plus 12 mois après le dernier échange.
- Données de la démonstration : elles disparaissent à la fermeture de l'onglet.

**8. Cookies et traceurs**
Le site ne dépose aucun cookie de mesure d'audience, de publicité ou de réseau social. Aucun consentement n'est donc demandé.
Si un outil de ce type était ajouté, cette page serait mise à jour et votre consentement serait recueilli au préalable lorsque la loi l'exige.

**9. Sécurité**
Le site est servi en HTTPS. Il ne comporte ni base de données, ni compte utilisateur, ni formulaire envoyé à un serveur, ce qui limite les données exposées.

**10. Vos droits**
Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation et d'opposition au traitement de vos données, ainsi que d'un droit à la portabilité lorsqu'il s'applique. Vous pouvez aussi définir des directives sur le sort de vos données après votre décès.
Pour exercer ces droits, écrivez à ${email}. Une réponse vous sera apportée dans un délai d'un mois, qui peut être prolongé dans les cas prévus par le RGPD. Une pièce d'identité peut vous être demandée en cas de doute raisonnable sur votre identité.

**11. Réclamation**
Si vous estimez que vos droits ne sont pas respectés, vous pouvez introduire une réclamation auprès de la CNIL : 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou sur cnil.fr.

**12. Évolution**
Cette politique peut évoluer, notamment si Aplomb devenait un vrai service avec des comptes, des clients et des documents : elle serait alors réécrite avant toute nouvelle collecte de données. La date de mise à jour figure en haut de cette page.`,
  };
}

/** Questions fréquentes (réponses validées pour la V1). */
export const FAQ: [string, string][] = [
  ['Aplomb envoie-t-il le devis tout seul ?',
    "Non. Rien ne part sans votre validation. Aplomb prépare le devis à partir de votre note, mais c'est vous qui relisez les lignes, ajustez les prix et décidez du moment de l'envoi. L'envoi se fait depuis votre propre messagerie, avec le PDF du devis : votre client reçoit un e-mail de vous, pas d'une machine."],
  ['Comment je saisis le chantier ?',
    "Sur place ou en sortant du chantier, vous collez votre note telle que vous l'avez prise : mesures, travaux, remarques. Par exemple : « Carrelage sol 12 m², faïence murs 18 m², déposer l'ancien lavabo ». Aplomb range chaque élément en ligne de devis (rubrique, quantité, unité) et signale ce qui manque, comme les fournitures ou le déplacement. Vous n'avez rien à ressaisir."],
  ['Et si un prix manque ?',
    "Le devis reste bloqué tant que vous n'avez pas confirmé les prix manquants. Aplomb n'invente aucun prix : chaque ligne sans tarif est marquée « à confirmer » en rouge. Vous saisissez le prix directement dans la ligne, le total se met à jour, et le bouton « Générer le devis » s'active quand tout est complet."],
  ['Aplomb remplace-t-il ma facturation électronique ?',
    "Pas dans cette version. Aplomb prépare vos devis et vos factures et les exporte en PDF et en CSV ; vous les déposez ensuite vous-même sur la plateforme de facturation que vous utilisez. Aplomb ne transmet rien à votre place et ne remplace pas votre logiciel de comptabilité."],
  ['Les exemples du site sont-ils réels ?',
    "Non. Kevin Ortizon est un artisan fictif, et les clients, les prix et les chantiers affichés sont des exemples inventés pour cette démonstration. Les documents produits dans la démo portent la mention « Document d'exemple, sans valeur ». Vous pouvez tout modifier dans la démo : rien n'est enregistré, tout disparaît à la fermeture de l'onglet."],
];
