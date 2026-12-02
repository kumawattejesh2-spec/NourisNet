# Recommendation Engine

## Current status
A small, deterministic heuristic engine is implemented as a starting point. It combines candidate rating, inventory availability and a soft weather modifier. It is not a trained ML model and its score is not a validated confidence probability.

## Planned inputs
Feedback, weather, inventory, historical popularity/consumption/waste, expected attendance and dish constraints.

## Planned output
Suggested dishes, estimated demand and preparation quantity, ingredient requirements, factors, confidence metadata and a plain-language “Why This Menu?” explanation.

## TODO
Calibrate weights with real, consented data; define nutritional/allergen constraints; validate quantity estimates against actual consumption; add model evaluation only if an ML approach is later justified.
