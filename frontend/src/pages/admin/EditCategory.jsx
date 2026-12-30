import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api, { authApi } from "../../api/axios";
import CategoryForm from "../../components/CategoryForm";

function EditCategory() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchCategory() {
            try {
                const response = await api.get(`/categories/${id}`);
                setCategory(response.data);
            } catch {
                setError("Unable to load category.");
            } finally {
                setLoading(false);
            }
        }

        fetchCategory();
    }, [id]);

    async function handleSave(data) {
        await authApi.put(`/categories/${id}`, data);
        navigate("/admin/categories");
    }

    if (loading) return <p>Loading category...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="admin-product-background px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-6">
                    Edit Category
                </h1>

                <CategoryForm
                    key={id}
                    initialCategory={category}
                    onSave={handleSave}
                />
            </div>
        </div>
    );
}

export default EditCategory;