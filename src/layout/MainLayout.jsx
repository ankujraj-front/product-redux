import { useDispatch, useSelector } from "react-redux";
import Cart from "../components/Cart";
import Navbar from "../components/Nav";
import { closeCart, openCart } from "../redux/features/cart/cartSlice";

function MainLayout({ children }) {
  const dispatch = useDispatch();
  const isCartOpen = useSelector((state) => state.cart.isOpen);

  return (
    <div>
      <Navbar onCartClick={() => dispatch(openCart())} />
      <main>{children}</main>
      <Cart isOpen={isCartOpen} onClose={() => dispatch(closeCart())} />
    </div>
  );
}
export default MainLayout;
