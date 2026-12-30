import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import { WishlistContext } from "../context/WishlistContext";
import { authApi } from "../api/axios";

export function useProductActions(productId) {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const { items, busy, loading, error, toggleWishlist } =
        useContext(WishlistContext);

    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");

    const isSaved = items.some(item => item.productId === productId);

    async function handleAddToCart() {
        if (!user) {
            navigate("/login");
            return;
        }

        setAdding(true);
        setMessage("");

        try {
            await authApi.post("/cart/items", {
                productId,
                quantity: 1
            });

            setMessage("Added to cart!");
        } catch {
            setMessage("Unable to add product to cart");
        } finally {
            setAdding(false);
        }
    }

    async function handleWishlist() {
        if (!user) {
            navigate("/login");
            return;
        }

        setMessage("");

        try {
            await toggleWishlist(productId);
        } catch {
            setMessage("Unable to update wishlist");
        }
    }

    return {
        user,
        adding,
        message,
        isSaved,
        busy,
        loading,
        error,
        handleAddToCart,
        handleWishlist
    };
}