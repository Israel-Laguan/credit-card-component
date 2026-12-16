import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import CreditCardForm from "./CreditCardForm";
import {
  checkNetwork,
  isValidCvv,
  networkToClass,
  validateCardForm,
  type CardFormValues,
} from "./cardValidation";
import Style from "./styles/CreditCard.module.css";
import Loading from "./Loading/Loading";

/** Fixed delay of the loading state before navigating to /completed. */
export const SUBMIT_DELAY_MS = 1200;

const CreditCard = () => {
  const navigate = useNavigate();
  const [values, setValues] = useState<CardFormValues>({
    name: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [touched, setTouched] = useState<
    Partial<Record<keyof CardFormValues, boolean>>
  >({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const network = checkNetwork(values.cardNumber);
  const { errors, isValid } = validateCardForm(values);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    []
  );

  const handleChange = (field: keyof CardFormValues, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
  };

  const handleBlur = (field: keyof CardFormValues) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (!isValid || loading) {
      return;
    }
    setLoading(true);
    timeoutRef.current = window.setTimeout(() => {
      navigate("/completed");
    }, SUBMIT_DELAY_MS);
  };

  return (
    <div className={Style.flexCreditCard}>
      <div className={Style.flipCard}>
        <div className={Style.flipCardInner}>
          <div data-network={networkToClass(network)} className={Style.flipCardFront}>
            {network}
            <p>{values.cardNumber}</p>
            <div className={Style.flexDateUser}>
              <p>{values.name}</p>
              <p>{values.expiry}</p>
            </div>
          </div>
          <div className={Style.flipCardBack} data-network={networkToClass(network)}>
            <span className={Style.CodeBarra}></span>
            <p className={Style.codeCard}>{values.cvv}</p>
          </div>
        </div>
        <Loading visible={loading} />
        {isValidCvv(values.cvv, network) && (
          <span className={Style.hoverCcv}>Mouse over the card to see the ccv</span>
        )}
      </div>
      <div>
        <CreditCardForm
          values={values}
          network={network}
          errors={errors}
          touched={touched}
          isValid={isValid}
          loading={loading}
          submitted={submitted}
          onChange={handleChange}
          onBlur={handleBlur}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
};

export default CreditCard;
