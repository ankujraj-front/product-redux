import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
} from "../redux/features/cart/cartSlice";
import {
  createRazorpayOrder,
  getRazorpayConfig,
  loadRazorpayCheckout,
  toCurrencySubunits,
} from "../services/paymentService";

const initialPaymentDetails = {
  name: "",
  email: "",
  contact: "",
};

function Cart({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const authUser = useSelector((state) => state.auth.user);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(initialPaymentDetails);
  const [paymentStatus, setPaymentStatus] = useState("idle");
  const [paymentMessage, setPaymentMessage] = useState("");
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const formattedTotal = totalPrice.toFixed(2);

  const handlePaymentChange = (event) => {
    const { name, value } = event.target;
    setPaymentDetails((details) => ({
      ...details,
      [name]: value,
    }));
  };

  const handleClose = () => {
    setIsCheckingOut(false);
    setPaymentStatus("idle");
    setPaymentMessage("");
    onClose();
  };

  const handleCheckoutClick = () => {
    if (!authUser) {
      setPaymentStatus("error");
      setPaymentMessage("Please login before checkout.");
      return;
    }

    setIsCheckingOut(true);
    setPaymentStatus("idle");
    setPaymentMessage("");
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();

    if (cartItems.length === 0) {
      setPaymentStatus("error");
      setPaymentMessage("Add items to your cart before paying.");
      return;
    }

    const hasEmptyField = Object.values(paymentDetails).some(
      (value) => value.trim() === ""
    );

    if (hasEmptyField) {
      setPaymentStatus("error");
      setPaymentMessage("Please enter your name, email, and phone number.");
      return;
    }

    const { keyId, orderApiUrl } = getRazorpayConfig();

    if (!keyId) {
      setPaymentStatus("error");
      setPaymentMessage("Add VITE_RAZORPAY_KEY_ID to your environment first.");
      return;
    }

    setPaymentStatus("processing");
    setPaymentMessage("Opening Razorpay checkout...");

    try {
      const isLoaded = await loadRazorpayCheckout();

      if (!isLoaded) {
        throw new Error("Razorpay checkout could not be loaded.");
      }

      const amount = toCurrencySubunits(totalPrice);
      const order = await createRazorpayOrder({
        amount,
        currency: "INR",
        items: cartItems,
      });

      const gateway = new window.Razorpay({
        key: keyId,
        amount: order?.amount || amount,
        currency: order?.currency || "INR",
        name: "ShopSphere",
        description: "Cart checkout",
        order_id: order?.id,
        prefill: {
          name: paymentDetails.name,
          email: paymentDetails.email,
          contact: paymentDetails.contact,
        },
        notes: {
          item_count: String(cartItems.length),
        },
        theme: {
          color: "#111827",
        },
        handler: (response) => {
          dispatch(clearCart());
          setPaymentDetails(initialPaymentDetails);
          setIsCheckingOut(false);
          setPaymentStatus("success");
          setPaymentMessage(
            `Payment successful. Payment ID: ${response.razorpay_payment_id}`
          );
        },
        modal: {
          ondismiss: () => {
            setPaymentStatus("idle");
            setPaymentMessage("");
          },
        },
      });

      gateway.open();

      if (!orderApiUrl) {
        setPaymentStatus("idle");
        setPaymentMessage(
          "Gateway opened without a server order. Add VITE_RAZORPAY_ORDER_API_URL before going live."
        );
      }
    } catch (error) {
      setPaymentStatus("error");
      setPaymentMessage(error.message || "Payment could not be started.");
    }
  };

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={handleClose}></div>}

      <aside className={`cart-drawer ${isOpen ? "cart-drawer-open" : ""}`}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="cart-close" onClick={handleClose}>
            X
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty-state">
            <p className="cart-empty">Your cart is empty.</p>
            {paymentStatus === "success" && (
              <p className="payment-message payment-success">{paymentMessage}</p>
            )}
          </div>
        ) : (
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.title} />

                <div className="cart-item-details">
                  <h3>{item.title}</h3>
                  <p>Rs {item.price}</p>

                  <div className="quantity-controls">
                    <button onClick={() => dispatch(decrementQuantity(item.id))}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => dispatch(incrementQuantity(item.id))}>
                      +
                    </button>
                  </div>

                  <button
                    className="cart-remove"
                    onClick={() => dispatch(removeFromCart(item.id))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="cart-total">
              <span>Total</span>
              <strong>Rs {formattedTotal}</strong>
            </div>

            {!isCheckingOut ? (
              <>
                <button className="checkout-button" onClick={handleCheckoutClick}>
                  Checkout
                </button>

                {paymentMessage && (
                  <p className={`payment-message payment-${paymentStatus}`}>
                    {paymentMessage}
                  </p>
                )}
              </>
            ) : (
            <form className="payment-form" onSubmit={handlePaymentSubmit}>
              <div className="payment-header">
                <h3>Payment</h3>
                <button type="button" onClick={() => setIsCheckingOut(false)}>
                  Back
                </button>
              </div>

              <label>
                Name on card
                <input
                  type="text"
                  name="name"
                  value={paymentDetails.name}
                  onChange={handlePaymentChange}
                  placeholder="Aarav Sharma"
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={paymentDetails.email}
                  onChange={handlePaymentChange}
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Phone
                <input
                  type="text"
                  name="contact"
                  inputMode="numeric"
                  value={paymentDetails.contact}
                  onChange={handlePaymentChange}
                  placeholder="9876543210"
                />
              </label>

              <button
                className="payment-button"
                type="submit"
                disabled={paymentStatus === "processing"}
              >
                {paymentStatus === "processing"
                  ? "Opening..."
                  : `Pay with Razorpay - Rs ${formattedTotal}`}
              </button>

              {paymentMessage && (
                <p className={`payment-message payment-${paymentStatus}`}>
                  {paymentMessage}
                </p>
              )}
            </form>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

export default Cart;
