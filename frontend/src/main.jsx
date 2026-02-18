import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import "leaflet/dist/leaflet.css";
import App from "./App.jsx";
import queryClient from "./libs/query-client.js";

createRoot(document.getElementById("root")).render(
  // <StrictMode></StrictMode>
  <>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </>
);
