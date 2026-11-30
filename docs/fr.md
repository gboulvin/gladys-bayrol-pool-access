# Bayrol Pool Access

Suivez votre régulateur de piscine Bayrol dans Gladys : pH, redox et température de l'eau, lus depuis le cloud Bayrol Pool Access.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Bayrol Pool Access** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez l'e-mail et le mot de passe de votre compte Bayrol Pool Access, ainsi que l'identifiant du régulateur (`cid`, visible dans l'adresse de la page de données du portail). Réglez si besoin les seuils d'alerte (pH 7,0–7,6, redox 650–800 mV par défaut) et l'intervalle de rafraîchissement (5 minutes par défaut). **Tester la connexion Bayrol** vérifie vos réglages.

Bayrol ne propose pas d'API officielle : l'intégration lit la vue web du portail avec votre compte, via le cloud. Le mot de passe reste dans Gladys et n'est jamais journalisé.

## Utilisation

Ajoutez l'appareil **Bayrol pool controller** depuis l'onglet Découverte : il expose pH, redox et température de l'eau, avec historique.

## Scènes et tableaux de bord

- **Déclencheur** _Paramètre de piscine hors plage_ : émis une fois quand le pH ou le redox sort de sa plage (variables : parameter, direction, value, min, max).
- **Déclencheur** _Régulateur injoignable_ : émis une fois par panne du cloud Bayrol.
- **Action** _Actualiser les mesures de la piscine_ : lit le cloud maintenant et renvoie pH, redox et température.
- **Widget** _État de la piscine_ : valeurs en direct, qualité de l'eau et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-bayrol-pool-access/issues).
