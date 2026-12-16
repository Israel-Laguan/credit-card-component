import "../shoppingCar/style/car.css";
import { Link } from "react-router-dom";

const products = [
  {
    id: "nike-force-white",
    name: "Nike Force Shoes",
    color: "white",
    image:
      "https://static.nike.com/a/images/t_default/89f96a84-f209-4559-b9da-28a153a85f2d/calzado-air-force-1-shadow-kTgn9J.png",
    price: "$200000",
  },
  {
    id: "nike-force-black",
    name: "Nike Force Shoes",
    color: "black",
    image:
      "https://static.nike.com/a/images/t_default/b7cf5b56-f924-488a-9fb0-65efcca79cc4/air-force-1-07-mens-shoes-5xqQ6q.png",
    price: "$305000",
  },
];

const ShoppingCar = () => (
  <div className="shoppingCar">
    <h1 style={{ color: "white" }}>Shopping cart</h1>
    <div className="flexCard">
      <div className="products">
        {products.map((product) => (
          <div className="product" key={product.id}>
            <div className="imageProduct">
              <img src={product.image} alt={`${product.name} in ${product.color}`} />
            </div>
            <div className="infoProduct">
              <p>{product.name}</p>
              <p>Color: {product.color}</p>
            </div>
            <div className="precioProduct">
              <p>{product.price}</p>
            </div>
            <div className="pay">
              <p>I pay</p>
              <p>Make your purchase now!</p>
              <Link className="link" to="/payment">
                To pay
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default ShoppingCar;
