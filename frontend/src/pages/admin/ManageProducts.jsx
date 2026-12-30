import { useEffect, useState } from "react";
import api, { authApi } from "../../api/axios";
import Pagination from "../../components/Pagination";
import { Link } from "react-router";

function ManageProducts() {
    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        api.get("/products/filter", {
            params: { page, size: 12 },
            signal: controller.signal
        })
            .then(response => {
                setProducts(response.data.content);
                setTotalPages(response.data.totalPages);
                setLoading(false);
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError("Failed to load products");
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [page, refreshKey]);

    async function handleDelete(productId) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
        return;
    }

        setDeleting(true);
        setActionError("");

        try {
            await authApi.delete(`/products/${productId}`);

            if (products.length === 1 && page > 0) {
                setPage(page - 1);
            }

            setRefreshKey(prev => prev + 1);

        } catch (err) {
            setActionError(
                err.response?.status === 409
                    ? "Cannot delete a product referenced by carts, wishlists or orders."
                    : "Unable to delete product."
            );
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="max-w-7xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Manage Products
            </h1>

            <Link
                to="/admin/products/new"
                className="brand-button inline-block text-white px-6 py-3 rounded-lg mb-6"
            >
                + Add Product
            </Link>

            {actionError && (
                <p role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-4">
                    {actionError}
                </p>
            )}

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left">

                        <thead className="brand-gradient text-white">
                            <tr>
                                {["ID", "Name", "Category", "Price", "Stock", "Actions"].map(column => (
                                    <th key={column} className="p-4">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {products.map(product => (
                                <tr key={product.id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="p-4">{product.id}</td>
                                    <td className="p-4">{product.name}</td>
                                    <td className="p-4">{product.categoryName}</td>
                                    <td className="p-4">₹{product.price.toFixed(2)}</td>
                                    <td className="p-4">{product.stock}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <Link
                                                to={`/admin/products/${product.id}/edit`}
                                                className="brand-button text-white px-4 py-2 rounded-lg text-sm"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                disabled={deleting}
                                                className="border border-red-500 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

            <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={newPage => {
                    if (newPage === page) return;
                    setLoading(true);
                    setError("");
                    setPage(newPage);
                }}
            />

        </div>
    );
}

export default ManageProducts;