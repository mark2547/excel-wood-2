/**
 * Material Inventory Feature Exports
 *
 * Barrel export for all material inventory functionality (Facility Staff)
 */

// Pages
export { default as MaterialInventoryList } from "./pages/MaterialInventoryList.jsx";
export { default as CreateMaterialInventory } from "./pages/CreateMaterialInventory.jsx";
export { default as EditMaterialInventory } from "./pages/EditMaterialInventory.jsx";

// Components
export { default as MaterialListModal } from "./components/MaterialListModal.jsx";

// Hooks
export { useMaterialInventory } from "./hooks/use-material-inventory.js";
export { useMaterialInventories } from "./hooks/use-material-inventory.js";
export { useCreateOrUpdateMaterialInventory } from "./hooks/use-material-inventory.js";
export { useUpdateMaterialInventory } from "./hooks/use-material-inventory.js";
export { useDeleteMaterialInventory } from "./hooks/use-material-inventory.js";
export { useIncrementMaterialQuantity } from "./hooks/use-material-inventory.js";
export { useDecrementMaterialQuantity } from "./hooks/use-material-inventory.js";

// Services
export * from "./services/material-inventory-api.js";
