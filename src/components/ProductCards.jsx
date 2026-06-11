import { useDispatch } from "react-redux";
import { addToCart, openCart } from "../redux/features/cart/cartSlice";

function ProductCard({ product, onViewDetails }) {
  const dispatch = useDispatch();

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    dispatch(openCart());
  };

  return (
    <div className="card">
      <img src={product.image} alt={product.title} />

      <div className="card-body">
        <h3>{product.title}</h3>

        <p className="price">Rs {product.price}</p>

        <div className="card-actions">
          
          <button onClick={handleAddToCart}>Add to Cart</button>
          <button
            className="secondary-button"
            onClick={() => onViewDetails(product.id)}
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
