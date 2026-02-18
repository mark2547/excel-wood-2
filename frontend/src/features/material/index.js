/**
 * Material Feature Exports
 *
 * Barrel export for all material-related functionality (Central Admin)
 */

// Pages (Central Admin - manage material definitions)
export { default as MaterialList } from "./pages/MaterialList.jsx";
export { default as CreateMaterial } from "./pages/CreateMaterial.jsx";
export { default as EditMaterial } from "./pages/EditMaterial.jsx";

// Hooks
export { useMaterial } from "./hooks/use-material.js";
export { useMaterials } from "./hooks/use-material.js";
export { useCreateMaterial } from "./hooks/use-material.js";
export { useUpdateMaterial } from "./hooks/use-material.js";

// Services
export * from "./services/material-api.js";
