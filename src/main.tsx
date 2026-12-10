import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router/dom";
import { router } from "./router";
import type { ClientOnErrorFunction } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./query-client";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const logError: ClientOnErrorFunction = (error, { location, pattern }) => {
  // ← NOVO
  console.error(`[Skyline] ${location.pathname} (${pattern})`, error);
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} onError={logError} />
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);
