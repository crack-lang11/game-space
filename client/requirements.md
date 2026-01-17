## Packages
framer-motion | For smooth UI transitions and overlays
clsx | Utility for conditional class names
tailwind-merge | Utility for merging tailwind classes

## Notes
- Game logic is implemented using a mutable GameEngine class to ensure 60fps performance without React render overhead.
- Canvas is full screen.
- Audio uses Web Audio API (Oscillators) so no assets are required.
- High scores are stored via simple POST/GET API.
