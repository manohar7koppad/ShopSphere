import { useState } from "react";

function CategoryForm({ initialCategory, onSave }) {
    const [name, setName] = useState(initialCategory?.name ?? "");
    const [description, setDescription] = useState(
        initialCategory?.description ?? ""
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fieldStyle =
        "w-full bg-[#F9F6F9] border border-[#76677B] rounded-lg p-3 mt-2 mb-4 focus:outline-none focus:border-[#4C1A42] focus:ring-2 focus:ring-[#4C1A42]/30";

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!name.trim()) {
            setError("Category name is required.");
            return;
        }

        setSaving(true);

        try {
            await onSave({
                name: name.trim(),
                description: description.trim()
            });
        } catch (err) {
            setError(
                err.response?.status === 409
                    ? "Category already exists or conflicts with existing data."
                    : "Unable to save category."
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-[#F2EDF2]/95 border border-slate-300 rounded-2xl p-6 shadow-xl backdrop-blur-sm"
        >
            {error && (
                <p role="alert" className="text-red-600 mb-4">
                    {error}
                </p>
            )}

            <label htmlFor="categoryName">Category Name</label>

            <input
                id="categoryName"
                type="text"
                value={name}
                onChange={event => setName(event.target.value)}
                maxLength={255}
                required
                className={fieldStyle}
            />

            <label htmlFor="categoryDescription">Description</label>

            <textarea
                id="categoryDescription"
                value={description}
                onChange={event => setDescription(event.target.value)}
                maxLength={255}
                rows={4}
                className={fieldStyle}
            />

            <button
                type="submit"
                disabled={saving}
                className="brand-button w-full text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
                {saving ? "Saving..." : "Save Category"}
            </button>
        </form>
    );
}

export default CategoryForm;