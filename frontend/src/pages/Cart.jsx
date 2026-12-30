import { useEffect, useState } from "react";
import { Link } from "react-router";
import { authApi } from "../api/axios";
import { ImageOff } from "lucide-react";

function Cart() {
    const [cart, setCart] = useState(null);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        authApi.get("/cart", {
            signal: controller.signal
        })
            .then(response => setCart(response.data))
            .catch(error => {
                if (!controller.signal.aborted) {
                    setError(error.response?.status === 401
                        ? "Please log in again"
                        : "Failed to load cart");
                }
            });

        return () => controller.abort();
    }, []);

    if (error) return <p>{error}</p>;
    if (!cart) return <p>Loading cart...</p>;

    async function handleUpdateQuantity(itemId, quantity) {
    if (quantity < 1) return;

    setUpdating(true);
    setActionError("");

    try {
        await authApi.put(`/cart/items/${itemId}`, {
            quantity
        });

        const response = await authApi.get("/cart");
        setCart(response.data);

    } catch {
        setActionError("Unable to update quantity. Check stock availability.");
    } finally {
        setUpdating(false);
    }
}

    async function handleRemove(itemId = null) {
    if (itemId === null &&
        !window.confirm("Clear your entire cart?")) return;

    setUpdating(true);
    setActionError("");

    try {
        const url = itemId === null
            ? "/cart"
            : `/cart/items/${itemId}`;

        await authApi.delete(url);

        const response = await authApi.get("/cart");
        setCart(response.data);

    } catch {
        setActionError("Failed to remove items");
    } finally {
        setUpdating(false);
    }
}

    return (
        <div className="max-w-6xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Shopping Cart
            </h1>
            {actionError && (
                <p role="alert" className="text-red-600 mb-4">
                    {actionError}
                </p>
            )}

            {cart.items.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-xl mb-6">
                        Your cart is empty
                    </p>

                    <Link to="/products"
                        className="brand-button text-white px-6 py-3 rounded-lg">
                        Explore Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 items-start">
                    <div>
                    {cart.items.map(item => (
                        <div key={item.id} className="flex flex-col sm:flex-row gap-5 bg-white border border-slate-200 rounded-xl shadow-sm p-5 mb-4">
                            <div className="w-full sm:w-32 h-32 bg-slate-100 rounded-lg flex items-center justify-center">
                                {item.imageUrl ? (
                                    <img
                                        src={item.imageUrl}
                                        alt={item.productName}
                                        className="w-full h-full object-contain p-3"
                                    />
                                ) : (
                                    <ImageOff size={36} className="text-slate-400" />
                                )}
                            </div>
                            <div className="flex-1">
                            <h2 className="font-semibold">
                                {item.productName}
                            </h2>

                            <p>Price: ₹{item.price}</p>
                            <div className="flex items-center gap-3 my-3">

                                <button
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                    disabled={updating || item.quantity <= 1}
                                    className="border rounded-lg px-3 py-1 hover:bg-[#4C1A42] hover:text-white disabled:opacity-40"
                                    aria-label="Decrease quantity"
                                >
                                    −
                                </button>

                                <span>{item.quantity}</span>

                                <button
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                    disabled={updating}
                                    className="border rounded-lg px-3 py-1 hover:bg-[#007C80] hover:text-white disabled:opacity-40"
                                    aria-label="Increase quantity"
                                >
                                    +
                                </button>

                            </div>
                            <p>Subtotal: ₹{item.subtotal.toFixed(2)}</p>
                            <button
                                onClick={() => handleRemove(item.id)}
                                disabled={updating}
                                className="text-red-600 hover:text-red-800 text-sm mt-3 cursor-pointer disabled:opacity-50"
                            >
                                Remove
                            </button>
                            </div>
                        </div>
                    ))}
                        </div>

                        <aside className="bg-slate-50 border border-slate-200 rounded-xl p-6">

                            <h2 className="text-xl font-bold text-[#4C1A42] mb-6">
                                Order Summary
                            </h2>

                            <div className="flex justify-between mb-4">
                                <span>Total Items</span>
                                <span>{cart.totalItems}</span>
                            </div>

                            <hr className="border-slate-200 mb-4" />

                            <div className="flex justify-between font-bold text-xl mb-6">
                                <span>Total</span>
                                <span>₹{cart.totalPrice.toFixed(2)}</span>
                            </div>

                            <Link
                                to="/checkout"
                                className="brand-button block text-center text-white w-full py-3 rounded-lg mb-3"
                            >
                                Proceed to Checkout
                            </Link>

                            <button
                                onClick={() => handleRemove()}
                                disabled={updating}
                                className="w-full border border-red-500 text-red-600 rounded-lg py-2 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-50"
                            >
                                Clear Cart
                            </button>

                        </aside>
                </div>
            )}

        </div>
    );
}

export default Cart;