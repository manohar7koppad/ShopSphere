import { useEffect, useState } from "react";

function SplashScreen() {
    const [visible, setVisible] = useState(() =>
        !sessionStorage.getItem("shopsphereSplashSeen") &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        if (!visible) return;

        const timer = setTimeout(() => {
            sessionStorage.setItem("shopsphereSplashSeen", "true");
            setVisible(false);
        }, 2200);

        return () => clearTimeout(timer);
    }, [visible]);

    if (!visible) return null;

    return (
        <div className="splash-screen" aria-hidden="true">
            <div className="splash-logo">

                <img
                    src="/images/shopsphere-icon.png"
                    alt=""
                    className="splash-cart"
                />

                <div className="splash-wordmark-reveal">
                    <div className="splash-wordmark">
                        <span className="splash-shop">Shop</span>
                        <span className="splash-sphere">Sphere</span>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default SplashScreen;