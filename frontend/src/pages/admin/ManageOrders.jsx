import { useEffect, useState } from "react";
import { authApi } from "../../api/axios";

function ManageOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        async function fetchOrders() {
            try {
                const response = await authApi.get("/orders");
                setOrders(response.data);
            } catch {
                setError("Unable to load orders.");
            } finally {
                setLoading(false);
            }
        }

        fetchOrders();
    }, []);

    const selectedOrder = orders.find(
        order => order.id === selectedOrderId
    );

    async function handleUpdateStatus(orderId, status) {
        if (!window.confirm(`Mark this order as ${status.toLowerCase()}?`)) {
            return;
        }

        setUpdating(true);
        setActionError("");

        try {
            await authApi.patch(`/orders/${orderId}/status`, {
                status
            });

            setOrders(prev =>
                prev.map(order =>
                    order.id === orderId
                        ? { ...order, status }
                        : order
                )
            );
        } catch {
            setActionError("Unable to update order status.");
        } finally {
            setUpdating(false);
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Manage Orders
            </h1>

            {actionError && (
                <p role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-4">
                    {actionError}
                </p>
            )}

            {loading ? (
                <p>Loading orders...</p>
            ) : error ? (
                <p className="text-red-600">{error}</p>
            ) : orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left">
                        <thead className="brand-gradient text-white">
                            <tr>
                                {["Order ID", "Customer", "Total",
                                    "Date", "Status", "Actions"].map(column => (
                                    <th key={column} className="p-4">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map(order => (
                                <tr
                                    key={order.id}
                                    className="border-b border-slate-200 hover:bg-slate-50"
                                >
                                    <td className="p-4">#{order.id}</td>

                                    <td className="p-4">
                                        {order.customerEmail}
                                    </td>

                                    <td className="p-4">
                                        ₹{Number(order.totalPrice).toFixed(2)}
                                    </td>

                                    <td className="p-4">
                                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                            order.status === "COMPLETED"
                                                ? "bg-green-100 text-green-700"
                                                : order.status === "CANCELLED"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {order.status}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <button
                                            onClick={() => setSelectedOrderId(order.id)}
                                            className="brand-button text-white px-4 py-2 rounded-lg text-sm cursor-pointer"
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                                </table>
                                {selectedOrder && (
                                    <section className="bg-slate-50 border border-slate-300 rounded-xl p-6 mt-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-2xl font-bold text-[#4C1A42]">
                                                Order #{selectedOrder.id}
                                            </h2>

                                            <button
                                                onClick={() => setSelectedOrderId(null)}
                                                className="text-slate-500 hover:text-red-600 cursor-pointer"
                                            >
                                                Close ✕
                                            </button>
                                        </div>

                                        <div className="space-y-2 mb-6">
                                            <p><strong>Recipient:</strong> {selectedOrder.recipientName}</p>
                                            <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                                            <p><strong>Address:</strong> {selectedOrder.shippingAddress}</p>
                                        </div>

                                        <h3 className="text-lg font-semibold mb-3">
                                            Ordered Products
                                        </h3>

                                        {selectedOrder.items.map(item => (
                                            <div
                                                key={item.productId}
                                                className="bg-white border border-slate-200 rounded-lg p-4 mb-3"
                                            >
                                                <p className="font-semibold">{item.productName}</p>
                                                <p>Quantity: {item.quantity}</p>
                                                <p>Unit Price: ₹{Number(item.unitPrice).toFixed(2)}</p>
                                                <p>Subtotal: ₹{Number(item.subtotal).toFixed(2)}</p>
                                            </div>
                                        ))}

                                        <p className="text-xl font-bold mt-4">
                                            Total: ₹{Number(selectedOrder.totalPrice).toFixed(2)}
                                        </p>

                                        {selectedOrder.status === "PLACED" && (
                                            <div className="flex flex-wrap gap-3 mt-6">
                                                <button
                                                    onClick={() =>
                                                        handleUpdateStatus(selectedOrder.id, "COMPLETED")
                                                    }
                                                    disabled={updating}
                                                    className="bg-green-700 hover:bg-green-800 text-white px-5 py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    Complete Order
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleUpdateStatus(selectedOrder.id, "CANCELLED")
                                                    }
                                                    disabled={updating}
                                                    className="border border-red-500 text-red-600 hover:bg-red-600 hover:text-white px-5 py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    Cancel Order
                                                </button>
                                            </div>
                                        )}
                                    </section>
                                )}
                </div>
            )}
        </div>
    );
}

export default ManageOrders;