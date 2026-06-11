const RAZORPAY_CHECKOUT_URL = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayScriptPromise;

export const getRazorpayConfig = () => ({
  keyId: import.meta.env.VITE_RAZORPAY_KEY_ID,
  orderApiUrl: import.meta.env.VITE_RAZORPAY_ORDER_API_URL,
});

export const toCurrencySubunits = (amount) => Math.round(Number(amount) * 100);

export const loadRazorpayCheckout = () => {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = RAZORPAY_CHECKOUT_URL;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
};

export const createRazorpayOrder = async ({ amount, currency, items }) => {
  const { orderApiUrl } = getRazorpayConfig();

  if (!orderApiUrl) {
    return null;
  }

  const response = await fetch(orderApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency,
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
      })),
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to create payment order.");
  }

  return response.json();
};
