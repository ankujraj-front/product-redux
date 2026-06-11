import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import LoginModal from "./LoginModal";
import { logout } from "../redux/features/auth/authSlice";

function Navbar({ onCartClick }) {
  const dispatch = useDispatch();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0)
  );

  return (
    <>
      <nav className="navbar">
        <div className="logo">ShopSphere</div>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#">Products</a>
          <a href="#">Cart</a>
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <span>{user.firstName || user.username}</span>
              <button onClick={() => dispatch(logout())}>Logout</button>
            </div>
          ) : (
            <button className="nav-icons" onClick={() => setIsLoginOpen(true)}>
              Login
            </button>
          )}

          <button className="nav-icons" onClick={onCartClick}>
            Cart: {cartCount}
          </button>
        </div>
      </nav>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
}

export default Navbar;
