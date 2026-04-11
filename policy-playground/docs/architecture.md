## Architecture
- **Raycasting Engine:** Uses the DDA (Digital Differential Analyzer) algorithm for efficient grid-intersection calculations.
- **Shader System:** GLSL vertex and fragment shaders for texture sampling, perspective correction, and simple lighting (shading based on wall distance).
- **Asset Pipeline:** Custom loaders for sprite sheets and wall textures.
- **Map System:** JSON-based grid maps defining wall types and entity spawn points.
