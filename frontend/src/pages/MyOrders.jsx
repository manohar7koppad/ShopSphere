import { useEffect, useState } from "react";
import { authApi } from "../api/axios";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        authApi.get("/orders/my-orders")
            .then(response => {
                setOrders(response.data);
            })
            .catch(() => {
                setError("Unable to load your orders.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const statusStyle = {
        PLACED: "bg-amber-100 text-amber-700",
        COMPLETED: "bg-green-100 text-green-700",
        CANCELLED: "bg-red-100 text-red-700"
    };

    if (loading) return <p className="p-6">Loading your orders...</p>;

    if (error) return <p className="p-6 text-red-600">{error}</p>;

    return (
        <div className="max-w-6xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-2">
                My Orders
            </h1>

            <p className="text-slate-500 mb-8">
                Track and manage your previous purchases.
            </p>

            {orders.length === 0 ? (
                <div className="text-center py-16">
                    <h2 className="text-xl font-semibold mb-3">
                        No orders yet!
                    </h2>

                    <p className="text-slate-500">
                        Your purchases will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">

                    {orders.map(order => (
                        <div
                            key={order.id}
                            className="border border-slate-200 rounded-xl p-6 shadow-sm"
                        >

                            <div className="flex flex-wrap justify-between gap-4 mb-5">

                                <div>
                                    <h2 className="font-bold text-lg text-[#4C1A42]">
                                        Order #{order.id}
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                                    </p>
                                </div>

                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                    statusStyle[order.status] ||
                                    "bg-slate-100 text-slate-700"
                                }`}>
                                    {order.status}
                                </span>

                            </div>

                            <div className="space-y-3">

                                {order.items.map((item, index) => (
                                    <div
                                        key={`${item.productId}-${index}`}
                                        className="flex justify-between items-center border-b border-slate-100 pb-3"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {item.productName}
                                            </p>

                                            <p className="text-sm text-slate-500">
                                                Quantity: {item.quantity}
                                            </p>
                                        </div>

                                        <p className="font-semibold">
                                            ₹{Number(item.subtotal).toFixed(2)}
                                        </p>
                                    </div>
                                ))}

                            </div>

                            <div className="mt-5 pt-4 border-t border-slate-200">

                                <p className="text-sm text-slate-600">
                                    Delivered to: {order.recipientName}
                                </p>

                                <p className="text-sm text-slate-500 mt-1">
                                    {order.shippingAddress}
                                </p>

                                <div className="flex justify-between items-center mt-5">
                                    <span className="font-semibold">
                                        Order Total
                                    </span>

                                    <span className="text-xl font-bold text-[#4C1A42]">
                                        ₹{Number(order.totalPrice).toFixed(2)}
                                    </span>
                                </div>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default MyOrders;