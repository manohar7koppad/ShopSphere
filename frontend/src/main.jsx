import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import AuthProvider from "./context/AuthProvider";
import "./index.css";
import App from "./App.jsx";
import WishlistProvider from "./context/WishlistProvider";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <WishlistProvider>
                    <App />
                </WishlistProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);