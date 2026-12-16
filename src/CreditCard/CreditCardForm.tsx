import { type FormEvent } from "react";
import Style from "./styles/CreditCardForm.module.css";
import {
  formatCardNumber,
  formatExpiry,
  type CardFormErrors,
  type CardFormValues,
  type CardNetwork,
} from "./cardValidation";

interface CreditCardFormProps {
  values: CardFormValues;
  network: CardNetwork;
  errors: CardFormErrors;
  touched: Partial<Record<keyof CardFormValues, boolean>>;
  isValid: boolean;
  loading: boolean;
  submitted: boolean;
  onChange: (field: keyof CardFormValues, value: string) => void;
  onBlur: (field: keyof CardFormValues) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const CreditCardForm = ({
  values,
  network,
  errors,
  touched,
  isValid,
  loading,
  submitted,
  onChange,
  onBlur,
  onSubmit,
}: CreditCardFormProps) => {
  const showError = (field: keyof CardFormErrors) =>
    (submitted || touched[field]) && errors[field]
      ? errors[field]
      : undefined;

  const describedBy = (field: keyof CardFormErrors) =>
    showError(field) ? `card-field-error-${field}` : undefined;

  return (
    <form className={Style.creditCardForm} onSubmit={onSubmit} noValidate>
      <fieldset className={Style.info_user}>
        <label htmlFor="card-name">Cardholder's Name</label>
        <input
          type="text"
          autoComplete="name"
          id="card-name"
          className="inputForm"
          value={values.name}
          onChange={(event) => onChange("name", event.target.value)}
          onBlur={() => onBlur("name")}
          aria-invalid={showError("name") ? true : undefined}
          aria-describedby={describedBy("name")}
        />
        {showError("name") && (
          <p id="card-field-error-name" className="fieldError" role="alert">
            {showError("name")}
          </p>
        )}
      </fieldset>
      <fieldset className={Style.info_user}>
        <label htmlFor="card-number">Card Number</label>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          id="card-number"
          className="inputForm"
          value={values.cardNumber}
          onChange={(event) =>
            onChange("cardNumber", formatCardNumber(event.target.value))
          }
          onBlur={() => onBlur("cardNumber")}
          aria-invalid={showError("cardNumber") ? true : undefined}
          aria-describedby={describedBy("cardNumber")}
        />
        {showError("cardNumber") && (
          <p id="card-field-error-cardNumber" className="fieldError" role="alert">
            {showError("cardNumber")}
          </p>
        )}
      </fieldset>
      <div>
        <fieldset className={Style.info_user}>
          <label htmlFor="card-expiry">MM/YY</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            id="card-expiry"
            className="inputForm"
            value={values.expiry}
            onChange={(event) =>
              onChange("expiry", formatExpiry(event.target.value))
            }
            onBlur={() => onBlur("expiry")}
            aria-invalid={showError("expiry") ? true : undefined}
            aria-describedby={describedBy("expiry")}
          />
          {showError("expiry") && (
            <p id="card-field-error-expiry" className="fieldError" role="alert">
              {showError("expiry")}
            </p>
          )}
        </fieldset>
        <fieldset className={Style.info_user}>
          <label htmlFor="card-cvv">CCV</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-csc"
            id="card-cvv"
            className="inputForm"
            value={values.cvv}
            onChange={(event) =>
              onChange("cvv", event.target.value.replace(/\D/g, "").slice(0, 4))
            }
            onBlur={() => onBlur("cvv")}
            aria-invalid={showError("cvv") ? true : undefined}
            aria-describedby={describedBy("cvv")}
          />
          {showError("cvv") && (
            <p id="card-field-error-cvv" className="fieldError" role="alert">
              {showError("cvv")}
            </p>
          )}
        </fieldset>
      </div>
      <fieldset>
        <label htmlFor="save-for-later">Save for later</label>
        <input id="save-for-later" className="checkbox" type="checkbox" defaultChecked />
      </fieldset>
      <div>
        <button type="submit" disabled={!isValid || loading}>
          {loading ? "Loading..." : "Pay"}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {network === "Your Bank" ? "" : `${network} card detected`}
      </p>
    </form>
  );
};

export default CreditCardForm;
