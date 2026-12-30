import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api, { authApi } from "../../api/axios";
import ProductForm from "../../components/ProductForm";

function AddProduct() {
    const [categories, setCategories] = useState(null);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        api.get("/categories")
            .then(response => setCategories(response.data))
            .catch(() => setError("Failed to load categories"));
    }, []);

    async function handleSave(product) {
        await authApi.post("/products", product);
        navigate("/admin/products");
    }

    if (error) return <p>{error}</p>;
    if (!categories) return <p>Loading categories...</p>;

    return (
        <div className="admin-product-background px-4 py-8">
            <div className="max-w-2xl mx-auto">

                <h1 className="text-3xl font-bold text-white mb-6">
                    Add Product
                </h1>

                <ProductForm
                    categories={categories}
                    onSave={handleSave}
                />

            </div>
        </div>
    );
}

export default AddProduct;