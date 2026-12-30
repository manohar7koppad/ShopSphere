import { useContext, useState } from "react";
import { Link } from "react-router";
import { ImageOff } from "lucide-react";
import { WishlistContext } from "../context/WishlistContext";

function Wishlist() {
    const { items, loading, error, busy, toggleWishlist } =
        useContext(WishlistContext);

    const [actionError, setActionError] = useState("");

    async function handleRemove(productId) {
        setActionError("");

        try {
            await toggleWishlist(productId);
        } catch {
            setActionError("Unable to remove product");
        }
    }

    if (loading) return <p>Loading wishlist...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="max-w-6xl mx-auto p-6">

            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                My Wishlist ({items.length})
            </h1>

            {actionError && (
                <p role="alert" className="text-red-600">{actionError}</p>
            )}

            {items.length === 0 ? (
                <div className="text-center py-16">
                    <p className="mb-6">Your wishlist is empty</p>

                    <Link to="/products"
                        className="brand-button text-white px-6 py-3 rounded-lg">
                        Explore Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                    {items.map(item => (
                        <div key={item.id}
                            className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">

                            <Link to={`/products/${item.productId}`}>

                                <div className="h-48 bg-slate-100 flex items-center justify-center">
                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt={item.productName}
                                            className="w-full h-full object-contain p-4"
                                        />
                                    ) : (
                                        <ImageOff size={48} />
                                    )}
                                </div>

                                <div className="p-4">
                                    <h2 className="font-semibold">
                                        {item.productName}
                                    </h2>
                                    <p className="font-bold mt-2">
                                        ₹{item.price.toFixed(2)}
                                    </p>
                                </div>

                            </Link>

                            <button
                                onClick={() => handleRemove(item.productId)}
                                disabled={busy}
                                className="text-red-600 px-4 pb-4 cursor-pointer disabled:opacity-50"
                            >
                                Remove
                            </button>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Wishlist;