import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Completed from "../Completed/Completed";
import CreditCard, { SUBMIT_DELAY_MS } from "./index";

const renderCreditCard = () =>
  render(
    <MemoryRouter initialEntries={["/payment"]}>
      <Routes>
        <Route path="/payment" element={<CreditCard />} />
        <Route path="/completed" element={<Completed />} />
      </Routes>
    </MemoryRouter>
  );

describe("CreditCard", () => {
  describe("accessibility and validation", () => {
    const user = userEvent.setup();

    it("renders every field with an accessible label", () => {
      renderCreditCard();
      expect(
        screen.getByLabelText(/cardholder's name/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/card number/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/mm\/yy/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/ccv/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /^pay$/i })).toBeDisabled();
    });

    it("shows an accessible error and keeps Pay disabled for an invalid Luhn card number", async () => {
      renderCreditCard();
      const cardNumber = screen.getByLabelText(/card number/i);
      await user.type(cardNumber, "4111111111111112");
      await user.tab(); // blur the card number field

      expect(screen.getByRole("alert")).toHaveTextContent(
        /not a valid card number/i
      );
      expect(cardNumber).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByRole("button", { name: /^pay$/i })).toBeDisabled();
    });

    it("validates the expiry and the CVV on blur", async () => {
      renderCreditCard();
      await user.type(screen.getByLabelText(/mm\/yy/i), "1327");
      await user.type(screen.getByLabelText(/ccv/i), "12");
      await user.tab();

      expect(screen.getAllByRole("alert")).toHaveLength(2);
      expect(screen.getByText(/valid future mm\/yy/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/ccv/i)).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });

    it("updates the card network label and class live as the user types", async () => {
      const { container } = renderCreditCard();
      const cardNumber = screen.getByLabelText(/card number/i);

      await user.type(cardNumber, "4512");
      expect(screen.getByText("Visa")).toBeInTheDocument();
      expect(
        container.querySelector('[data-network="visa"]')
      ).toBeInTheDocument();

      await user.clear(cardNumber);
      await user.type(cardNumber, "9999");
      expect(screen.getByText("Your Bank")).toBeInTheDocument();
      expect(
        container.querySelector('[data-network="your"]')
      ).toBeInTheDocument();
    });
  });

  describe("submission", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("enables Pay with a valid card form and navigates to /completed", async () => {
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      });
      renderCreditCard();

      await user.type(
        screen.getByLabelText(/cardholder's name/i),
        "Israel Laguan"
      );
      await user.type(screen.getByLabelText(/card number/i), "4532015112830366");
      await user.type(screen.getByLabelText(/mm\/yy/i), "1227");
      await user.type(screen.getByLabelText(/ccv/i), "123");

      const payButton = screen.getByRole("button", { name: /^pay$/i });
      expect(payButton).toBeEnabled();

      await user.click(payButton);

      expect(screen.getByRole("button", { name: /loading/i })).toBeDisabled();
      expect(screen.getByRole("status", { name: /processing payment/i })).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(SUBMIT_DELAY_MS);
      });

      expect(
        screen.getByRole("heading", { name: /payment completed/i })
      ).toBeInTheDocument();
      expect(screen.getByText(/thanks for your purchase/i)).toBeInTheDocument();
    });
  });
});
