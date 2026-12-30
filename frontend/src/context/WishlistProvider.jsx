import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { WishlistContext } from "./WishlistContext";
import { authApi } from "../api/axios";

function WishlistProvider({ children }) {
    const { user } = useContext(AuthContext);
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (user?.role !== "CUSTOMER") return;

        const controller = new AbortController();

        authApi.get("/wishlist", {
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setResult({ user, items: response.data });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setResult({ user, error: "Failed to load wishlist" });
                }
            });

        return () => controller.abort();
    }, [user]);

    const current = result?.user === user ? result : null;

    async function toggleWishlist(productId) {
    if (!current?.items || busy) return;

    setBusy(true);

    try {
        const existing = current.items.find(
            item => item.productId === productId
        );

        if (existing) {
            await authApi.delete(`/wishlist/items/${existing.id}`);

            setResult(previous => previous?.user === user
                ? {
                    ...previous,
                    items: previous.items.filter(item => item.id !== existing.id)
                }
                : previous
            );

        } else {
            const response = await authApi.post("/wishlist/items", {
                productId
            });

            setResult(previous => previous?.user === user
                ? {
                    ...previous,
                    items: [...previous.items, response.data]
                }
                : previous
            );
        }
    } finally {
        setBusy(false);
    }
}

    return (
        <WishlistContext.Provider value={{
            items: current?.items ?? [],
            loading: user?.role === "CUSTOMER" && !current,
            error: current?.error ?? "",
            busy,
            toggleWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
}

export default WishlistProvider;