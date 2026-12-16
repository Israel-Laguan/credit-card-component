import "./Loading.css";

interface LoadingProps {
  visible: boolean;
}

const Loading = ({ visible }: LoadingProps) => (
  <div
    className="lds-ring"
    role="status"
    aria-live="polite"
    aria-label={visible ? "Processing payment" : undefined}
    aria-hidden={!visible}
  >
    <div></div>
    <div></div>
  </div>
);

export default Loading;
