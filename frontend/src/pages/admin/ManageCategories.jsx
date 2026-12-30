import { useEffect, useState } from "react";
import api, { authApi } from "../../api/axios";
import { Link } from "react-router";

function ManageCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await api.get("/categories");
                setCategories(response.data);
            } catch {
                setError("Unable to load categories.");
            } finally {
                setLoading(false);
            }
        }

        fetchCategories();
    }, []);

    async function handleDelete(categoryId) {
        if (!window.confirm("Are you sure you want to delete this category?")) {
            return;
        }

        setDeleting(true);
        setActionError("");

        try {
            await authApi.delete(`/categories/${categoryId}`);

            setCategories(prev =>
                prev.filter(category => category.id !== categoryId)
            );
        } catch (err) {
            setActionError(
                err.response?.status === 409
                    ? "Cannot delete a category that contains products."
                    : "Unable to delete category."
            );
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Manage Categories
            </h1>

            <Link
                to="/admin/categories/new"
                className="brand-button text-white px-6 py-3 rounded-lg inline-block mb-6"
            >
                + Add Category
            </Link>

            {actionError && (
                <p role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-4">
                    {actionError}
                </p>
            )}

            {loading ? (
                <p>Loading categories...</p>
            ) : error ? (
                <p className="text-red-600">{error}</p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left">
                        <thead className="brand-gradient text-white">
                            <tr>
                                {["ID", "Name", "Description", "Actions"].map(column => (
                                    <th key={column} className="p-4">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {categories.map(category => (
                                <tr
                                    key={category.id}
                                    className="border-b border-slate-200 hover:bg-slate-50"
                                >
                                    <td className="p-4">{category.id}</td>
                                    <td className="p-4">{category.name}</td>
                                    <td className="p-4">{category.description || "—"}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <Link
                                                to={`/admin/categories/${category.id}/edit`}
                                                className="brand-button text-white px-4 py-2 rounded-lg text-sm"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                onClick={() => handleDelete(category.id)}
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
        </div>
    );
}

export default ManageCategories;