import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import App from "./App";
import ShoppingCar from "./shoppingCar/Car";
import Completed from "./Completed/Completed";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ShoppingCar />} />
        <Route path="/payment" element={<App />} />
        <Route path="/completed" element={<Completed />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
