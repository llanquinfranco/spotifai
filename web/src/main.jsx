import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthProvider.jsx";
import RouteTitle from "./components/RouteTitle.jsx";
import App from "./App.jsx";
import "./styles/styles.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <RouteTitle />
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
);
