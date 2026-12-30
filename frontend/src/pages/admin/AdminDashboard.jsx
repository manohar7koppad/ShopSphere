import { useEffect, useState } from "react";
import api, { authApi } from "../../api/axios";
import { Link } from "react-router";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const config = { signal: controller.signal };

        Promise.all([
            api.get("/products/filter?page=0&size=1", config),
            api.get("/categories", config),
            authApi.get("/orders", config),
            authApi.get("/users", config)
        ])
            .then(([products, categories, orders, users]) => {
                setStats({
                    Products: products.data.totalElements,
                    Categories: categories.data.length,
                    Orders: orders.data.length,
                    Users: users.data.length
                });
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError("Failed to load dashboard");
                }
            });

        return () => controller.abort();
    }, []);

    if (error) return <p>{error}</p>;
    if (!stats) return <p>Loading dashboard...</p>;

    return (
        <div className="max-w-7xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-8">
                Admin Dashboard
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(stats).map(([name, count]) => (
                    <div key={name} className="brand-gradient text-white rounded-xl p-6 shadow-md">
                        <p>{name}</p>
                        <h2 className="text-4xl font-bold mt-3">{count}</h2>
                    </div>
                ))}
            </div>
            <Link
                to="/admin/products"
                className="brand-button inline-block text-white px-6 py-3 rounded-lg mt-8"
            >
                Manage Products
            </Link>

            <Link
                to="/admin/categories"
                className="brand-button text-white px-6 py-3 rounded-lg inline-block ml-3"
            >
                Manage Categories
            </Link>

            <Link
                to="/admin/orders"
                className="brand-button text-white px-6 py-3 rounded-lg inline-block ml-3"
            >
                Manage Orders
            </Link>

            <Link
                to="/admin/users"
                className="brand-button text-white px-6 py-3 rounded-lg inline-block ml-3"
            >
                Manage Users
            </Link>

        </div>
    );
}

export default AdminDashboard;