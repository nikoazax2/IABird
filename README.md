# 🐦 Simulation d'apprentissage de vol par IA

Un projet de simulation où des oiseaux virtuels apprennent à voler grâce aux algorithmes génétiques et aux réseaux de neurones.

## 🎯 Concept

Ce projet démontre comment une IA peut apprendre un comportement complexe (le vol) sans programmation explicite, uniquement par évolution et sélection naturelle simulée.

### Comment ça fonctionne ?

1. **Physique réaliste** : Chaque oiseau est soumis à la gravité, la traînée aérodynamique, et peut générer de la portance en battant des ailes
2. **Cerveau neuronal** : Chaque oiseau possède un réseau de neurones qui contrôle ses muscles
3. **Évolution génétique** : Les meilleurs oiseaux transmettent leurs "gènes" aux générations suivantes
4. **Amélioration progressive** : Génération après génération, les oiseaux deviennent meilleurs au vol

## 📁 Fichiers du projet

### `bird-ai-simulation.js` - Version console
Simulation en ligne de commande qui affiche les statistiques de chaque génération.

**Utilisation :**
```bash
node bird-ai-simulation.js
```

**Paramètres ajustables :**
- `populationSize` : Nombre d'oiseaux par génération (défaut: 50)
- `generations` : Nombre de générations à simuler (défaut: 50)
- `mutationRate` : Taux de mutation (défaut: 0.1)

### `bird-ai-visualization.html` - Version visuelle
Interface web interactive qui montre les oiseaux en temps réel.

**Utilisation :**
1. Ouvrir le fichier dans un navigateur web
2. Observer les oiseaux apprendre à voler
3. Utiliser les contrôles pour ajuster la simulation

**Contrôles disponibles :**
- ⏯ Pause/Reprendre : Met en pause la simulation
- ⏩ Accélérer : Double la vitesse (jusqu'à x8)
- ⏪ Ralentir : Réduit la vitesse (jusqu'à x0.25)
- ⏭ Génération suivante : Passe immédiatement à la génération suivante
- 🔄 Recommencer : Redémarre avec une nouvelle population

## 🧬 Architecture technique

### Réseau de neurones
```
6 entrées → 8 neurones cachés → 2 sorties

Entrées (capteurs):
- Position verticale (normalisée)
- Vélocité verticale
- Vélocité horizontale
- Angle (sin)
- Angle (cos)
- Vitesse totale

Sorties (contrôles):
- Force de battement d'ailes (0-1)
- Angle des ailes (-1 à 1)
```

### Physique

L'oiseau est soumis à plusieurs forces :

1. **Gravité** : Force constante vers le bas (9.8 m/s²)
2. **Portance** : Générée par le battement d'ailes, contrôlée par le réseau de neurones
3. **Traînée** : Résistance de l'air proportionnelle au carré de la vitesse

### Algorithme génétique

**Processus d'évolution :**
1. Évaluation : Chaque oiseau est évalué selon son fitness
2. Sélection : Les meilleurs oiseaux sont sélectionnés (sélection par tournoi)
3. Élitisme : Les 10% meilleurs sont conservés intacts
4. Reproduction : Nouveaux oiseaux créés par clonage des meilleurs
5. Mutation : Modifications aléatoires des poids du réseau de neurones

**Calcul du fitness :**
```javascript
fitness = distance_parcourue × 2
        + temps_de_survie × 10
        + bonus_altitude (si proche de 300px)
        + hauteur_maximale × 0.5
        - pénalité_vitesse_excessive
```

## 📊 Résultats attendus

Après environ 20-30 générations, vous devriez observer :

- Les oiseaux restent en vol plus longtemps
- Ils développent des patterns de battement d'ailes efficaces
- Ils maintiennent une altitude stable
- Leur trajectoire devient plus contrôlée

Après 50+ générations :

- Vol stable et prolongé
- Meilleure gestion de l'énergie
- Trajectoires optimisées
- Fitness score qui se stabilise autour de 600-700

## 🔧 Personnalisation

### Modifier les paramètres physiques

Dans la classe `Bird`, vous pouvez ajuster :

```javascript
this.mass = 1;              // Masse de l'oiseau
this.wingArea = 1.5;        // Surface des ailes
this.maxWingForce = 15;     // Force maximale de battement
this.airDensity = 0.01;     // Densité de l'air
```

### Modifier l'architecture du réseau

Dans la classe `NeuralNetwork` :

```javascript
this.inputSize = 6;    // Nombre de capteurs
this.hiddenSize = 8;   // Neurones dans la couche cachée
this.outputSize = 2;   // Nombre d'actuateurs
```

### Ajuster l'algorithme génétique

```javascript
// Taux de mutation
child.brain.mutate(0.1);  // 10% de chance de mutation par poids

// Taille du tournoi
tournamentSelection(tournamentSize = 5);

// Taux d'élitisme
const eliteCount = Math.floor(this.populationSize * 0.1);  // 10%
```

## 🚀 Améliorations possibles

1. **Capteurs additionnels** : Ajout de capteurs pour détecter les obstacles
2. **Environnement dynamique** : Vents, thermiques, obstacles
3. **Objectifs multiples** : Atteindre des cibles, collecter des objets
4. **Visualisation 3D** : Utilisation de Three.js pour un rendu 3D
5. **Apprentissage par renforcement** : Remplacement de l'algorithme génétique par Q-learning ou PPO
6. **Anatomie complexe** : Ajout de parties du corps articulées
7. **Sauvegarde des meilleurs** : Export/import des meilleurs cerveaux

## 📚 Concepts illustrés

Ce projet démontre plusieurs concepts importants en IA :

- **Apprentissage non supervisé** : Pas besoin de données d'entraînement
- **Évolution artificielle** : Sélection naturelle simulée
- **Réseaux de neurones** : Prise de décision basée sur des capteurs
- **Simulation physique** : Modélisation d'un système dynamique
- **Optimisation** : Recherche de solutions dans un espace de paramètres

## 🎓 Ressources pour aller plus loin

- [NEAT (NeuroEvolution of Augmenting Topologies)](https://en.wikipedia.org/wiki/Neuroevolution_of_augmenting_topologies)
- [Algorithmes génétiques](https://fr.wikipedia.org/wiki/Algorithme_g%C3%A9n%C3%A9tique)
- [Apprentissage par renforcement](https://fr.wikipedia.org/wiki/Apprentissage_par_renforcement)
- [Réseaux de neurones artificiels](https://fr.wikipedia.org/wiki/R%C3%A9seau_de_neurones_artificiels)

## 📝 Licence

Ce projet est open source et libre d'utilisation pour l'apprentissage et l'expérimentation.

---

**Amusez-vous bien à observer l'évolution de vos oiseaux ! 🦅✨**
