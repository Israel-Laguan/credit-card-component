import { Link } from "react-router-dom";
import "./App.css";
import CreditCard from "./CreditCard";

function App() {
  return (
    <div className="App">
      <header>
        <span>
          <Link to="/" aria-label="Back to shopping cart">
            &#8249;
          </Link>
        </span>
        <span>Complete your Payment</span>
      </header>
      <CreditCard />
    </div>
  );
}

export default App;
