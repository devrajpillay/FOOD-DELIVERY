import React, { useContext, useState, useEffect } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { QrCode, CheckCircle, Truck } from "lucide-react";

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItems, url, setCartItems } =
    useContext(StoreContext);
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("cod"); // 'cod' or 'online'
  const [showQR, setShowQR] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (event) => {
    setData((data) => ({ ...data, [event.target.name]: event.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Bundle the order items
    let orderItems = food_list
      .filter((item) => cartItems[item._id] > 0)
      .map((item) => ({ ...item, quantity: cartItems[item._id] }));

    const orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 2,
      paymentMethod: paymentMethod,
    };

    if (paymentMethod === "online") {
      setShowQR(true); // Show the QR Code Modal
    } else {
      submitOrderToBackend(orderData); // Direct COD submission
    }
  };

  const submitOrderToBackend = async (orderData) => {
    try {
      // Check if URL is defined to avoid the /undefined/ error
      const backendUrl = url || "http://localhost:4000";
      const response = await axios.post(
        backendUrl + "/api/order/place",
        orderData,
        { headers: { token } },
      );

      if (response.data.success) {
        setCartItems({}); // Clear the cart
        setIsOrdered(true); // Show Success Screen
        setTimeout(() => navigate("/myorders"), 5000);
      }
    } catch (error) {
      console.error("Order failed", error);
      alert("Something went wrong with the server.");
    }
  };

  if (isOrdered) {
    return (
      <div className="order-success-container">
        <CheckCircle size={80} color="#22c55e" />
        <h2>Order Successful!</h2>
        <p>It will reach to you soon. Redirecting to your orders...</p>
        <button onClick={() => navigate("/myorders")}>View My Orders</button>
      </div>
    );
  }

  return (
    <div className="place-order-container">
      <form onSubmit={handlePlaceOrder} className="place-order">
        <div className="place-order-left">
          <p className="title">Delivery Information</p>
          <div className="multi-fields">
            <input
              required
              name="firstName"
              onChange={onChangeHandler}
              placeholder="First name"
            />
            <input
              required
              name="lastName"
              onChange={onChangeHandler}
              placeholder="Last name"
            />
          </div>
          <input
            required
            name="email"
            onChange={onChangeHandler}
            type="email"
            placeholder="Email address"
          />
          <input
            required
            name="street"
            onChange={onChangeHandler}
            placeholder="Street"
          />
          <div className="multi-fields">
            <input
              required
              name="city"
              onChange={onChangeHandler}
              placeholder="City"
            />
            <input
              required
              name="state"
              onChange={onChangeHandler}
              placeholder="State"
            />
          </div>
          <input
            required
            name="phone"
            onChange={onChangeHandler}
            placeholder="Phone"
          />
        </div>

        <div className="place-order-right">
          <div className="cart-total">
            <h2>Cart Totals</h2>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>$2</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>${getTotalCartAmount() + 2}</b>
            </div>

            <div className="payment-method-select">
              <p className="title">Select Payment Method</p>
              <div
                onClick={() => setPaymentMethod("cod")}
                className={`method ${paymentMethod === "cod" ? "active" : ""}`}
              >
                <Truck size={20} /> <span>Cash on Delivery</span>
              </div>
              <div
                onClick={() => setPaymentMethod("online")}
                className={`method ${paymentMethod === "online" ? "active" : ""}`}
              >
                <QrCode size={20} /> <span>Online Payment (QR)</span>
              </div>
            </div>

            <button type="submit">
              PROCEED TO {paymentMethod === "cod" ? "CHECKOUT" : "PAYMENT"}
            </button>
          </div>
        </div>
      </form>

      {/* QR CODE MODAL */}
      {showQR && (
        <div className="qr-modal-overlay">
          <div className="qr-modal">
            <h3>Scan to Pay</h3>
            <p>Total Amount: ${getTotalCartAmount() + 2}</p>
            <img
              src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=YourPaymentLinkHere"
              alt="QR Code"
            />
            <p className="small">Scan using any UPI App</p>
            <button
              className="done-btn"
              onClick={() => {
                setShowQR(false);
                submitOrderToBackend({
                  address: data,
                  items: [],
                  amount: getTotalCartAmount() + 2,
                  paymentMethod: "online",
                });
              }}
            >
              DONE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaceOrder;
