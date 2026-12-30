import { Link } from "react-router";
import { ImageOff, Heart } from "lucide-react";
import { useProductActions } from "../hooks/useProductActions";

function ProductCard({ product }) {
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
    } = useProductActions(product.id);

    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow relative">
            
            {user?.role !== "ADMIN" && (
                <button
                    onClick={handleWishlist}
                    disabled={busy || loading || Boolean(error)}
                    aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={isSaved}
                    className="absolute top-3 right-3 z-10 bg-white shadow-md rounded-full p-2 cursor-pointer hover:scale-110 transition-transform disabled:opacity-50"
                >
                    <Heart
                        size={24}
                        className={`text-[#4C1A42] ${isSaved ? "fill-[#4C1A42]" : "fill-none"
                            }`}
                    />
                </button>
            )}
            
            <Link to={`/products/${product.id}`} className="block group">
            <div className="h-52 bg-slate-100 flex items-center justify-center">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <ImageOff size={48} className="text-slate-400" />
                )}
            </div>

            <div className="p-4">
                <p className="text-sm text-slate-500">
                    {product.categoryName}
                </p>

                <h3 className="font-semibold text-lg truncate group-hover:text-[#4C1A42] transition-colors duration-300">
                    {product.name}
                </h3>

                <p className="text-xl font-bold text-slate-900 mt-2">
                    ₹{product.price.toFixed(2)}
                </p>

                <p className={`text-sm mt-2 ${
                    product.stock > 0 ? "text-green-600" : "text-red-600"
                }`}>
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                </p>
            </div>
            </Link>
            {user?.role !== "ADMIN" && (
                <div className="px-4 pb-4">
                    <button
                        onClick={handleAddToCart}
                        disabled={adding || product.stock <= 0}
                        className="brand-button w-full text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                        {adding ? "Adding..." : "Add to Cart"}
                    </button>

                    {message && (
                        <p role="status" className="text-sm mt-2">
                            {message}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ProductCard;