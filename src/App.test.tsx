import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import App from "./App";
import Completed from "./Completed/Completed";
import { SUBMIT_DELAY_MS } from "./CreditCard";
import ShoppingCar from "./shoppingCar/Car";

const renderApp = (initialEntry = "/payment") =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<ShoppingCar />} />
        <Route path="/payment" element={<App />} />
        <Route path="/completed" element={<Completed />} />
      </Routes>
    </MemoryRouter>
  );

describe("App", () => {
  it("renders the payment form with accessible labels", () => {
    renderApp();
    expect(screen.getByLabelText(/card number/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^pay$/i })).toBeDisabled();
  });

  it("navigates back to the shopping cart", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(
      screen.getByRole("link", { name: /back to shopping cart/i })
    );

    expect(
      screen.getByRole("heading", { name: /shopping cart/i })
    ).toBeInTheDocument();
  });

  describe("purchase flow", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("completes a purchase end to end with a valid card", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderApp();

      await user.type(
        screen.getByLabelText(/cardholder's name/i),
        "Israel Laguan"
      );
      await user.type(screen.getByLabelText(/card number/i), "4532015112830366");
      await user.type(screen.getByLabelText(/mm\/yy/i), "1227");
      await user.type(screen.getByLabelText(/ccv/i), "123");

      await user.click(screen.getByRole("button", { name: /^pay$/i }));

      act(() => {
        vi.advanceTimersByTime(SUBMIT_DELAY_MS);
      });

      expect(
        screen.getByRole("heading", { name: /payment completed/i })
      ).toBeInTheDocument();
    });
  });
});
