import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { ImageOff, Heart } from "lucide-react";
import api from "../api/axios";
import { useProductActions } from "../hooks/useProductActions";

function ProductDetails() {
    const { id } = useParams();
    const {
    user,
    adding,
    message,
    isSaved,
    busy,
    loading,
    error,
    handleAddToCart,
    handleWishlist
} = useProductActions(Number(id));
    const [result, setResult] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        api.get(`/products/${id}`, {
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setResult({ id, product: response.data });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setResult({ id, error: "Failed to load product" });
                }
            });

        return () => controller.abort();
    }, [id]);

    if (result?.id !== id) return <p>Loading product...</p>;
    if (result.error) return <p>{result.error}</p>;

    const product = result.product;

    return (
        <div className="max-w-6xl mx-auto p-6">

            <Link to="/products" className="text-[#4C1A42]">
                ← Back to Products
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-6">

                <div className="bg-slate-100 rounded-2xl h-96 flex items-center justify-center">
                    {product.imageUrl ? (
                        <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-contain p-6"
                        />
                    ) : (
                        <ImageOff size={64} className="text-slate-400" />
                    )}
                </div>

                <div>
                    <p className="text-slate-500">
                        {product.categoryName}
                    </p>

                    <h1 className="text-3xl font-bold mt-2">
                        {product.name}
                    </h1>

                    <p className="text-2xl font-bold text-[#4C1A42] mt-4">
                        ₹{product.price.toFixed(2)}
                    </p>

                    <p className="text-slate-600 mt-6">
                        {product.description}
                    </p>

                    <p className="mt-4">
                        {product.stock > 0
                            ? `${product.stock} units available`
                            : "Out of Stock"}
                    </p>
                    {user?.role !== "ADMIN" && (
                        <div className="mt-8">

                            <div className="flex gap-4">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={adding || product.stock <= 0}
                                    className="brand-button text-white px-8 py-3 rounded-lg cursor-pointer disabled:opacity-50"
                                >
                                    {adding ? "Adding..." : "Add to Cart"}
                                </button>

                                <button
                                    onClick={handleWishlist}
                                    disabled={busy || loading || Boolean(error)}
                                    aria-pressed={isSaved}
                                    className="border border-[#4C1A42] text-[#4C1A42] rounded-lg px-4 py-3 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    <Heart size={22} fill={isSaved ? "currentColor" : "none"} />
                                    {isSaved ? "Wishlisted" : "Wishlist"}
                                </button>
                            </div>

                            {message && (
                                <p role="status" className="mt-3">{message}</p>
                            )}

                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default ProductDetails;