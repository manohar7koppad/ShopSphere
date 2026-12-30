import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api, { authApi } from "../../api/axios";
import ProductForm from "../../components/ProductForm";

function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchData() {
            try {
                const [productRes, categoryRes] = await Promise.all([
                    api.get(`/products/${id}`),
                    api.get("/categories")
                ]);

                setProduct(productRes.data);
                setCategories(categoryRes.data);
            } catch {
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [id]);

    async function handleSave(data) {
        await authApi.put(`/products/${id}`, data);
        navigate("/admin/products");
    }

    if (loading) return <p>Loading product...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="admin-product-background px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-6">
                    Edit Product
                </h1>

                <ProductForm
                    key={id}
                    initialProduct={product}
                    categories={categories}
                    onSave={handleSave}
                />
            </div>
        </div>
    );
}

export default EditProduct;