# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Bird AI learning simulation where virtual birds learn to fly through genetic algorithms and neural networks, without explicit programming. Birds evolve over generations to develop stable flight patterns.

## Running the Simulation

**Console version:**

```bash
node bird-ai-simulation.js
# or
npm start
```

**Web visualization:**
Open [bird-ai-visualization.html](bird-ai-visualization.html) in a browser for interactive controls.

## Architecture

### Three Core Systems

1. **Neural Network (NeuralNetwork class)**

   - Architecture: 6 inputs → 8 hidden neurons → 2 outputs
   - Inputs: position (y), velocity (y/x), angle (sin/cos), total speed
   - Outputs: wing flap force (0-1), wing angle (-1 to 1)
   - Uses tanh activation function
   - Weight mutation for evolution

2. **Physics Simulation (Bird class)**

   - Forces: gravity (9.8 m/s²), wing-generated lift, air drag
   - Physics parameters: mass, wingArea, maxWingForce, airDensity
   - Birds die when leaving canvas bounds (x: 0-1000, y: 0-600)
   - deltaTime typically 0.016 (60 FPS)

3. **Genetic Algorithm (GeneticAlgorithm class)**
   - Tournament selection (5 competitors)
   - Elitism: 10% best birds preserved unchanged
   - Mutation rate: 10% chance per weight
   - Fitness formula:
     ```
     fitness = distance × 2
               + timeAlive × 10
               + heightBonus (target: 300px)
               + maxHeight × 0.5
               - excessSpeedPenalty
     ```

### Key Parameters

Adjust these in the respective classes to modify behavior:

**Population & Evolution:**

- `populationSize`: Birds per generation (default: 50 console, 30 web)
- `generations`: Number of generations to run (default: 50)
- `mutationRate`: Probability of weight mutation (default: 0.1)

**Physics:**

- `Bird.mass`: Bird mass (default: 1)
- `Bird.maxWingForce`: Maximum wing flap strength (default: 15)
- `Bird.airDensity`: Air resistance factor (default: 0.01)

**Neural Network:**

- `NeuralNetwork.hiddenSize`: Hidden layer neurons (default: 8)

## Expected Results

- **Generations 1-20:** Birds learn basic flight mechanics, survival time increases
- **Generations 20-30:** Development of consistent flapping patterns, altitude control
- **Generations 50+:** Stable flight, fitness scores stabilize around 600-700

## Code Structure

Both files ([bird-ai-simulation.js](bird-ai-simulation.js) and [bird-ai-visualization.html](bird-ai-visualization.html)) contain complete implementations with identical core logic. The HTML version adds canvas rendering and UI controls.
