  // main.jsx
  // This is the entry point of the entire React app.
  // It finds the <div id="root"> in index.html and renders our App inside it.

  // StrictMode: a helper that warns us about potential problems during development.
  // It doesn't affect the actual output — it's only active in development mode.
  import { StrictMode } from "react";

  // createRoot: the modern way to start a React app (React 18+)
  import { createRoot } from "react-dom/client";

  // Our main App component that contains all the pages
  import App from "./App.jsx";

  // Find the HTML element with id="root" in index.html,
  // then render the entire React app inside it.
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
