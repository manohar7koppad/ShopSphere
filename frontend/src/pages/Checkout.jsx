import { useEffect, useState } from "react";
import { Link } from "react-router";
import { authApi } from "../api/axios";

function Checkout() {
    const [cart, setCart] = useState(null);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [placing, setPlacing] = useState(false);

    const [form, setForm] = useState({
        recipientName: "",
        phone: "",
        shippingAddress: ""
    });

    useEffect(() => {
        authApi.get("/cart")
            .then(response => setCart(response.data))
            .catch(() => setError("Failed to load cart"));
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleCheckout(event) {
        event.preventDefault();
        setError("");
        setPlacing(true);

        try {
            const response = await authApi.post("/orders/checkout", form);
            setOrder(response.data);
        } catch {
            setError("Unable to place order. Please check your cart.");
        } finally {
            setPlacing(false);
        }
    }

    if (order) {
        return (
            <div className="text-center p-12">
                <h1 className="text-3xl font-bold text-[#007C80]">
                    Order Placed Successfully!
                </h1>
                <p className="mt-4">Order ID: #{order.id}</p>
                <p className="mb-6">Total: ₹{order.totalPrice.toFixed(2)}</p>

                <Link to="/products" className="brand-button text-white px-6 py-3 rounded-lg">
                    Continue Shopping
                </Link>
            </div>
        );
    }

    if (!cart) return <p>{error || "Loading checkout..."}</p>;
    if (cart.items.length === 0) return <p>Your cart is empty.</p>;

    return (
        <div className="max-w-xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Checkout
            </h1>

            <form onSubmit={handleCheckout} className="border border-slate-200 rounded-xl p-6">

                <label>Recipient Name
                    <input
                        name="recipientName"
                        value={form.recipientName}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3 mt-2 mb-4"
                    />
                </label>

                <label>Phone Number
                    <input
                        name="phone"
                        type="tel"
                        pattern="[0-9]{10}"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg p-3 mt-2 mb-4"
                    />
                </label>

                <label>Shipping Address
                    <textarea
                        name="shippingAddress"
                        value={form.shippingAddress}
                        onChange={handleChange}
                        required
                        maxLength={500}
                        className="w-full border rounded-lg p-3 mt-2 mb-4"
                    />
                </label>

                <p className="mb-4">Payment: Cash on Delivery</p>

                <p className="font-bold text-xl mb-4">
                    Total: ₹{cart.totalPrice.toFixed(2)}
                </p>

                {error && <p role="alert" className="text-red-600 mb-4">{error}</p>}

                <button
                    type="submit"
                    disabled={placing}
                    className="brand-button text-white w-full py-3 rounded-lg cursor-pointer disabled:opacity-50"
                >
                    {placing ? "Placing order..." : "Place Order"}
                </button>

            </form>
        </div>
    );
}

export default Checkout;