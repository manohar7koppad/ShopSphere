import { useState } from "react";

function ProductForm({ initialProduct, categories, onSave }) {
    const [form, setForm] = useState({
        name: initialProduct?.name ?? "",
        description: initialProduct?.description ?? "",
        price: initialProduct?.price ?? "",
        stock: initialProduct?.stock ?? "",
        imageUrl: initialProduct?.imageUrl ?? "",
        categoryId: initialProduct?.categoryId ?? ""
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fieldStyle =
    "w-full bg-[#F9F6F9] border border-[#76677B] rounded-lg p-3 mt-2 mb-4 focus:outline-none focus:border-[#4C1A42] focus:ring-2 focus:ring-[#4C1A42]/30";

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);

        try {
            await onSave({
                ...form,
                price: Number(form.price),
                stock: Number(form.stock),
                categoryId: Number(form.categoryId),
                imageUrl: form.imageUrl.trim() || null
            });
        } catch {
            setError("Unable to save product. Check the entered details.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}
            className="bg-[#F2EDF2]/95 border border-slate-300 rounded-2xl p-6 shadow-xl backdrop-blur-sm">

            <label>Product Name
                <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={255}
                    className={fieldStyle}
                />
            </label>

            <label>Description
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={200}
                    className={fieldStyle}
                />
            </label>

            <label>Price (₹)
                <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                    className={fieldStyle}
                />
            </label>

            <label>Stock
                <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                    className={fieldStyle}
                />
            </label>

            <label>Image URL
                <input
                    name="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={handleChange}
                    maxLength={255}
                    className={fieldStyle}
                />
            </label>

            <label>Category
                <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                    className={fieldStyle}
                >
                    <option value="">Select Category</option>

                    {categories.map(category => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </label>

            {error && <p role="alert" className="text-red-600 mb-4">{error}</p>}

            <button
                type="submit"
                disabled={saving}
                className="brand-button text-white w-full py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
                {saving ? "Saving..." : "Save Product"}
            </button>

        </form>
    );
}

export default ProductForm;