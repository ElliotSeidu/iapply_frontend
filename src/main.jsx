import "./lib/zodConfig";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { warmUpApi } from "./lib/api";

if (import.meta.env.PROD) warmUpApi();

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);