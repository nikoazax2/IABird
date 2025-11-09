// Simulation d'apprentissage de vol pour un oiseau avec algorithmes génétiques
// Node.js - Pas de dépendances externes requises

class Vector2D {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  add(v) {
    return new Vector2D(this.x + v.x, this.y + v.y);
  }

  multiply(scalar) {
    return new Vector2D(this.x * scalar, this.y * scalar);
  }

  magnitude() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize() {
    const mag = this.magnitude();
    if (mag === 0) return new Vector2D(0, 0);
    return new Vector2D(this.x / mag, this.y / mag);
  }
}

// Réseau de neurones simple
class NeuralNetwork {
  constructor(weights = null) {
    // Architecture: 6 inputs -> 8 hidden -> 2 outputs
    this.inputSize = 6;
    this.hiddenSize = 8;
    this.outputSize = 2;

    if (weights) {
      this.weights = weights;
    } else {
      this.weights = this.randomWeights();
    }
  }

  randomWeights() {
    return {
      inputHidden: Array(this.inputSize).fill(0).map(() =>
        Array(this.hiddenSize).fill(0).map(() => Math.random() * 2 - 1)
      ),
      hiddenOutput: Array(this.hiddenSize).fill(0).map(() =>
        Array(this.outputSize).fill(0).map(() => Math.random() * 2 - 1)
      ),
      hiddenBias: Array(this.hiddenSize).fill(0).map(() => Math.random() * 2 - 1),
      outputBias: Array(this.outputSize).fill(0).map(() => Math.random() * 2 - 1)
    };
  }

  activate(inputs) {
    // Couche cachée
    const hidden = [];
    for (let h = 0; h < this.hiddenSize; h++) {
      let sum = this.weights.hiddenBias[h];
      for (let i = 0; i < this.inputSize; i++) {
        sum += inputs[i] * this.weights.inputHidden[i][h];
      }
      hidden.push(Math.tanh(sum)); // Fonction d'activation
    }

    // Couche de sortie
    const outputs = [];
    for (let o = 0; o < this.outputSize; o++) {
      let sum = this.weights.outputBias[o];
      for (let h = 0; h < this.hiddenSize; h++) {
        sum += hidden[h] * this.weights.hiddenOutput[h][o];
      }
      outputs.push(Math.tanh(sum));
    }

    return outputs;
  }

  clone() {
    return new NeuralNetwork(JSON.parse(JSON.stringify(this.weights)));
  }

  mutate(mutationRate = 0.1) {
    const mutateValue = (val) => {
      if (Math.random() < mutationRate) {
        return val + (Math.random() * 2 - 1) * 0.5;
      }
      return val;
    };

    for (let i = 0; i < this.inputSize; i++) {
      for (let h = 0; h < this.hiddenSize; h++) {
        this.weights.inputHidden[i][h] = mutateValue(this.weights.inputHidden[i][h]);
      }
    }

    for (let h = 0; h < this.hiddenSize; h++) {
      for (let o = 0; o < this.outputSize; o++) {
        this.weights.hiddenOutput[h][o] = mutateValue(this.weights.hiddenOutput[h][o]);
      }
      this.weights.hiddenBias[h] = mutateValue(this.weights.hiddenBias[h]);
    }

    for (let o = 0; o < this.outputSize; o++) {
      this.weights.outputBias[o] = mutateValue(this.weights.outputBias[o]);
    }
  }
}

// Classe Bird (Oiseau)
class Bird {
  constructor(brain = null) {
    this.position = new Vector2D(50, 300);
    this.velocity = new Vector2D(0, 0);
    this.angle = 0;
    this.brain = brain || new NeuralNetwork();
    
    // Propriétés physiques
    this.mass = 1;
    this.wingArea = 1.5;
    this.maxWingForce = 15;
    this.airDensity = 0.01;
    
    // Métriques de fitness
    this.alive = true;
    this.fitness = 0;
    this.distanceTraveled = 0;
    this.timeAlive = 0;
    this.maxHeight = 300;
  }

  getSensorInputs() {
    // Normalisation des capteurs pour le réseau de neurones
    return [
      this.position.y / 600,           // Hauteur normalisée
      this.velocity.y / 10,             // Vélocité verticale
      this.velocity.x / 10,             // Vélocité horizontale
      Math.sin(this.angle),             // Angle (composante x)
      Math.cos(this.angle),             // Angle (composante y)
      this.velocity.magnitude() / 15    // Vitesse totale
    ];
  }

  think() {
    const inputs = this.getSensorInputs();
    const outputs = this.brain.activate(inputs);
    
    // Sortie 0: Force de battement d'ailes (0 à 1)
    // Sortie 1: Angle des ailes (-1 à 1)
    return {
      flapForce: (outputs[0] + 1) / 2,  // Convertir de [-1,1] à [0,1]
      wingAngle: outputs[1]              // Garder [-1,1]
    };
  }

  update(deltaTime) {
    if (!this.alive) return;

    // Le cerveau décide quoi faire
    const decision = this.think();

    // Application des forces
    const forces = new Vector2D(0, 0);

    // Gravité
    forces.y += this.mass * 9.8;

    // Force de battement d'ailes
    const flapPower = decision.flapForce * this.maxWingForce;
    const wingAngleRad = decision.wingAngle * Math.PI / 4; // ±45 degrés
    
    // Composantes du battement
    forces.y -= flapPower * Math.cos(wingAngleRad);
    forces.x += flapPower * Math.sin(wingAngleRad) * 0.3;

    // Traînée aérodynamique
    const speed = this.velocity.magnitude();
    const dragCoefficient = 0.05;
    const drag = speed * speed * dragCoefficient * this.airDensity;
    
    if (speed > 0) {
      const dragForce = this.velocity.normalize().multiply(-drag);
      forces.x += dragForce.x;
      forces.y += dragForce.y;
    }

    // Mise à jour de la physique
    const acceleration = forces.multiply(1 / this.mass);
    this.velocity = this.velocity.add(acceleration.multiply(deltaTime));
    this.position = this.position.add(this.velocity.multiply(deltaTime));

    // Mise à jour de l'angle basé sur la vélocité
    if (this.velocity.magnitude() > 0.5) {
      this.angle = Math.atan2(this.velocity.y, this.velocity.x);
    }

    // Métriques
    this.timeAlive += deltaTime;
    this.distanceTraveled += Math.abs(this.velocity.x * deltaTime);
    this.maxHeight = Math.max(this.maxHeight, 600 - this.position.y);

    // Vérification des limites
    if (this.position.y > 600 || this.position.y < 0 || 
        this.position.x < 0 || this.position.x > 1000) {
      this.alive = false;
    }

    // Calcul du fitness
    this.calculateFitness();
  }

  calculateFitness() {
    // Fitness basé sur plusieurs facteurs
    let fitness = 0;
    
    // Distance parcourue (encourager le déplacement horizontal)
    fitness += this.distanceTraveled * 2;
    
    // Temps de survie
    fitness += this.timeAlive * 10;
    
    // Maintien d'une altitude raisonnable (bonus si entre 200-400)
    const targetHeight = 300;
    const heightDiff = Math.abs(this.position.y - targetHeight);
    fitness += Math.max(0, 100 - heightDiff);
    
    // Bonus pour hauteur maximale atteinte
    fitness += this.maxHeight * 0.5;
    
    // Pénalité pour vitesse excessive (instabilité)
    const excessSpeed = Math.max(0, this.velocity.magnitude() - 20);
    fitness -= excessSpeed * 5;

    this.fitness = Math.max(0, fitness);
  }

  clone() {
    const newBird = new Bird(this.brain.clone());
    return newBird;
  }
}

// Algorithme génétique
class GeneticAlgorithm {
  constructor(populationSize = 50) {
    this.populationSize = populationSize;
    this.population = [];
    this.generation = 0;
    this.bestFitness = 0;
    this.avgFitness = 0;

    // Créer la population initiale
    for (let i = 0; i < populationSize; i++) {
      this.population.push(new Bird());
    }
  }

  evolve() {
    // Trier par fitness
    this.population.sort((a, b) => b.fitness - a.fitness);

    // Statistiques
    this.bestFitness = this.population[0].fitness;
    this.avgFitness = this.population.reduce((sum, bird) => sum + bird.fitness, 0) / this.populationSize;

    console.log(`\n=== Génération ${this.generation} ===`);
    console.log(`Meilleur fitness: ${this.bestFitness.toFixed(2)}`);
    console.log(`Fitness moyen: ${this.avgFitness.toFixed(2)}`);
    console.log(`Meilleur - Distance: ${this.population[0].distanceTraveled.toFixed(2)}, Temps: ${this.population[0].timeAlive.toFixed(2)}s`);

    // Nouvelle génération
    const newPopulation = [];

    // Élitisme : garder les 10% meilleurs
    const eliteCount = Math.floor(this.populationSize * 0.1);
    for (let i = 0; i < eliteCount; i++) {
      newPopulation.push(this.population[i].clone());
    }

    // Reproduction avec sélection par tournoi
    while (newPopulation.length < this.populationSize) {
      const parent = this.tournamentSelection();
      const child = parent.clone();
      child.brain.mutate(0.1);
      newPopulation.push(child);
    }

    this.population = newPopulation;
    this.generation++;
  }

  tournamentSelection(tournamentSize = 5) {
    let best = this.population[Math.floor(Math.random() * this.population.length)];
    
    for (let i = 1; i < tournamentSize; i++) {
      const competitor = this.population[Math.floor(Math.random() * this.population.length)];
      if (competitor.fitness > best.fitness) {
        best = competitor;
      }
    }
    
    return best;
  }

  simulate(duration = 10) {
    const deltaTime = 0.016; // ~60 FPS
    const steps = Math.floor(duration / deltaTime);

    for (let step = 0; step < steps; step++) {
      let aliveCount = 0;
      
      for (const bird of this.population) {
        if (bird.alive) {
          bird.update(deltaTime);
          aliveCount++;
        }
      }

      // Si tous les oiseaux sont morts, arrêter la simulation
      if (aliveCount === 0) {
        console.log(`Tous les oiseaux sont morts à l'étape ${step}/${steps}`);
        break;
      }
    }
  }

  run(generations = 100) {
    console.log('🐦 Démarrage de la simulation d\'apprentissage de vol...\n');
    
    for (let gen = 0; gen < generations; gen++) {
      this.simulate(10); // Simuler 10 secondes
      this.evolve();
      
      // Afficher un résumé tous les 10 générations
      if ((gen + 1) % 10 === 0) {
        console.log(`\n📊 Progrès après ${gen + 1} générations:`);
        console.log(`   Amélioration du fitness: ${((this.bestFitness / Math.max(1, this.avgFitness)) * 100).toFixed(1)}% au-dessus de la moyenne`);
      }
    }

    console.log('\n✅ Simulation terminée !');
    console.log(`\n🏆 Résultats finaux (Génération ${this.generation}):`);
    console.log(`   Meilleur fitness: ${this.bestFitness.toFixed(2)}`);
    console.log(`   Fitness moyen: ${this.avgFitness.toFixed(2)}`);
    console.log(`   Distance max parcourue: ${this.population[0].distanceTraveled.toFixed(2)}`);
    console.log(`   Temps de vol max: ${this.population[0].timeAlive.toFixed(2)}s`);
  }
}

// Lancement de la simulation
const ga = new GeneticAlgorithm(50); // 50 oiseaux par génération
ga.run(50); // 50 générations

console.log('\n💡 Pour voir une visualisation, vous pouvez adapter ce code avec un canvas HTML/Canvas ou Three.js');
