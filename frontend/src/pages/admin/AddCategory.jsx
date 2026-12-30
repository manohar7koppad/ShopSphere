import { useNavigate } from "react-router";
import { authApi } from "../../api/axios";
import CategoryForm from "../../components/CategoryForm";

function AddCategory() {
    const navigate = useNavigate();

    async function handleSave(data) {
        await authApi.post("/categories", data);
        navigate("/admin/categories");
    }

    return (
        <div className="admin-product-background px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-white mb-6">
                    Add Category
                </h1>

                <CategoryForm onSave={handleSave} />
            </div>
        </div>
    );
}

export default AddCategory;