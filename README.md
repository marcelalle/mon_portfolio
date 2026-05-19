# Portfolio ALLE Marcel 🎓

## À propos

Portfolio personnel d'**ALLE Marcel**, étudiant en Licence 1 **Systèmes Informatiques & Logiciels** à l'École Supérieure de Commerce et d'Administration d'Entreprise (ESCAE-BÉNIN).

Passionné par le développement logiciel, l'architecture système et les nouvelles technologies, ce projet combine un site portfolio moderne avec une application d'enquête socio-économique.

---

## 📁 Structure du Projet

```
mon_portfolio/
├── index.html                  # Page d'accueil du portfolio
├── enquete.html               # Page d'enquête socio-économique
├── admin-enquete.html         # Interface d'administration pour les enquêtes
├── mentions-legales.html      # Mentions légales
│
├── js/
│   ├── main.js               # Scripts principaux du portfolio
│   └── enquete.js            # Scripts pour l'application d'enquête
│
├── css/
│   ├── style.css             # Styles principaux
│   ├── enquete.css           # Styles de l'enquête
│   └── style-from.css        # Styles additionnels des formulaires
│
├── php/
│   ├── save_enquete.php      # Sauvegarde des réponses d'enquête
│   ├── admin-get-data.php    # Récupération des données pour l'admin
│   ├── test_permissions.php  # Test des permissions
│   ├── test_simple.php       # Tests simples
│   └── test-admin.php        # Tests d'administration
│
├── images/                    # Ressources images (AVIF)
│   ├── enfant.avif
│   └── etude.avif
│
├── documents/
│   └── expose.md             # Exposé: "L'Adressage IP et les Différents Protocoles Réseau"
│
└── reponses/                 # Données collectées
    ├── reponses_enquete_2026-02-24.json
    ├── reponses_enquete_2026-02-25.json
    ├── reponses_enquete_2026-02-26.json
    ├── reponses_enquete_2026-02-27.json
    ├── reponses_enquete_2026-02-28.json
    ├── reponses_enquete_2026-03-01.json
    ├── reponses_enquete_2026-03-31.json
    └── reponses_enquete_complet.csv
```

---

## 🎯 Fonctionnalités

### Portfolio (`index.html`)
- ✅ Navigation responsive avec menu mobile
- ✅ Thème sombre/clair (Dark Mode)
- ✅ Sections : Accueil, Profil, Compétences, Projets, Parcours, Contact
- ✅ Design moderne avec animations
- ✅ Accessibilité web (ARIA labels, contraste)

### Application d'Enquête (`enquete.html`)
- 📊 Formulaire socio-économique pour ESCAE-BÉNIN
- 💾 Sauvegarde des réponses en JSON
- 🔒 Confidentialité et anonymat des données
- 📈 Collecte et export des résultats (JSON + CSV)

### Interface Administration (`admin-enquete.html`)
- 🔐 Accès sécurisé aux données
- 📥 Récupération des réponses collectées
- 📊 Gestion des données d'enquête

---

## 🛠️ Technologies Utilisées

### Frontend
- **HTML5** - Structure sémantique
- **CSS3** - Design responsive et thématisation
- **JavaScript** - Interactivité et gestion des formulaires
- **Font Awesome 6** - Icônes
- **Google Fonts (Poppins, Roboto Mono)** - Typographie

### Backend
- **PHP** - Traitement des données, API
- **JSON** - Format de stockage des réponses
- **CSV** - Export des données

### Ressources
- **Images AVIF** - Optimisation des performances
- **Favicon personnalisé** - Branding

---

## 🚀 Installation et Utilisation

### Prérequis
- Un serveur web avec support PHP (Apache, Nginx, etc.)
- PHP 7.4 ou supérieur

### Déploiement Local
1. **Cloner ou télécharger** le projet
2. **Placer** les fichiers dans le répertoire web du serveur
3. **Accéder** via `http://localhost/mon_portfolio/`

### Configuration
- Assurez-vous que le dossier `reponses/` a les permissions d'écriture pour que PHP puisse sauvegarder les enquêtes
- Vérifiez les paramètres PHP de votre serveur (max upload size, timeouts, etc.)

---

## 📊 Données d'Enquête

Les réponses collectées sont sauvegardées dans le dossier `reponses/` :
- **Format JSON** : Un fichier par date (`reponses_enquete_YYYY-MM-DD.json`)
- **Format CSV** : Export complet (`reponses_enquete_complet.csv`)

**Confidentialité** : Toutes les données restent anonymes et confidentielles.

---

## 📚 Documentation

### Documents Pédagogiques
- `documents/expose.md` - Exposé complet sur :
  - L'adressage IP (IPv4, IPv6, publique, privée)
  - Les protocoles réseau (IP, TCP, UDP, DNS, DHCP, ARP, ICMP)
  - Études approfondies des réseaux informatiques

---

## 👤 Auteur

**ALLE Marcel**
- 📚 Étudiant Licence 1 - Systèmes Informatiques & Logiciels
- 🏫 ESCAE-BÉNIN (École Supérieure de Commerce et d'Administration d'Entreprise)
- 📅 Février 2026

---

## 📄 Mentions Légales

Consulter [mentions-legales.html](mentions-legales.html) pour les conditions d'utilisation.

---

## 🔗 Liens Utiles

- **Portfolio** : [index.html](index.html)
- **Enquête** : [enquete.html](enquete.html)
- **Administration** : [admin-enquete.html](admin-enquete.html)
- **Exposé Académique** : [documents/expose.md](documents/expose.md)

---

## 📝 Notes

- Le projet est en développement continu
- Contributions bienvenues
- Pour toute question ou suggestion, consulter les contacts du portfolio

---

**Dernière mise à jour** : Mai 2026
