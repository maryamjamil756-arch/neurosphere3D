# NeuroSphere 3D — Interactive AI Laboratory

A browser-based educational AI laboratory for CS 205. It demonstrates AI techniques through visible, interactive, explainable browser-side implementations.

## Included working demonstrations
- Three.js 3D feed-forward neural-network visualization with pulsing neuron glow and animated connection signals.
- Ambient moving background particles.
- Artificial neuron weighted-sum and sigmoid calculator.
- Sigmoid, ReLU, and Tanh activation comparison.
- BFS and DFS graph traversal with animated visited nodes.
- Propositional-logic truth-value calculator.
- Trainable single-layer perceptron for AND / OR datasets, with predictions and measured accuracy.
- Rule-based expert system: user-selected facts trigger explicit IF–THEN rules and show the fired-rule trace.
- Dijkstra weighted shortest-path planner with a highlighted lowest-cost route.
- Responsive layout, keyboard-operable native form controls, and reduced-motion support.

## Run locally
1. Extract the ZIP folder.
2. Open the folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Keep an internet connection for the Three.js CDN and Google Fonts.

Alternatively, run:
```bash
python -m http.server 5500
```
Then open `http://localhost:5500`.

## Rubric coverage guide
| Rubric area | Demonstration in this project |
|---|---|
| 1. Course content and conceptual understanding | AI Knowledge Hub, neural-network visualization, documentation |
| 2. Mathematical and logical foundations | Weighted-sum neuron calculator, activation functions, truth table |
| 3. Knowledge representation and reasoning | Propositional logic and transparent IF–THEN expert system |
| 4. Search and optimization algorithms | BFS, DFS, and weighted Dijkstra route planning |
| 5. AI algorithm implementation | Browser-side perceptron training and rule inference |
| 6. Interactive AI laboratories | Neuron playground, activation lab, search, training, expert system, route planner |
| 7. Visualization and animation | 3D network, pulsing neurons, moving signals, ambient particles, animated graph nodes |
| 8. Experimentation and performance evaluation | AND/OR dataset experiments, epochs, errors, predictions, accuracy |
| 9. Real-world intelligent applications | Explainable study-support expert-system scenario and route-planning scenario |
| 10. Website design and user experience | Responsive layout, navigation, visual feedback, interactive controls |
| 11. Originality and innovation | Integrated 3D neural lab plus explainable inference and route-planning demos |
| 12. Documentation, presentation and viva | This README, in-page explanations, formulas, and visible rule traces |

## Important technical notes
- The 3D neural network is an educational visualization, not a trained deep-learning model.
- The perceptron is a real single-layer learning implementation for the four rows of the selected AND / OR truth-table dataset.
- The expert system is a deterministic rule-based demonstration. It is not a generative chatbot.
- Dijkstra operates on the small weighted graph displayed in the route-planning lab.
- The project runs its demonstrations locally in the browser; it does not send user inputs to a server.
- The route planner's edge values are illustrative teaching costs, not live road distances or traffic data.
- External CDN access is required for Three.js and Google Fonts.

## Suggested viva explanation
Be ready to explain:
1. What inputs, weights, bias, and activation functions do in an artificial neuron.
2. How BFS uses a queue and DFS uses a stack.
3. How the perceptron updates weights from prediction error.
4. How the expert system matches facts to IF–THEN rules and why each rule fired.
5. Why Dijkstra selects the unvisited node with the smallest tentative distance.
6. Why the 3D neural visualization is illustrative and separate from the trained perceptron.
