import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

// Cloudflare Pages / normal browser storage adapter.
// The original app uses window.storage, which only exists in the ChatGPT artifact environment.
// This makes the same app work as a public web app.
if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(key);
      return value === null ? null : { key, value };
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      return { key, value };
    },
    async delete(key) {
      localStorage.removeItem(key);
      return true;
    },
    async list(prefix = "") {
      const keys = Object.keys(localStorage).filter((key) => key.startsWith(prefix));
      return { keys };
    },
  };
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
