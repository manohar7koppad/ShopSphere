import { ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useContext(AuthContext);
    console.log("Current role:", user?.role);
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/");
    }
    return (
        <nav className="brand-gradient text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">

            <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
                <div className="bg-[#F8F6F9] rounded-lg p-1">
                    <img
                        src="/images/shopsphere-icon.png"
                        alt=""
                        className="w-9 h-9 object-contain"
                    />
                </div>

                <span>ShopSphere</span>
            </Link>

            <div className="flex gap-6">
                <Link to="/" className="hover:text-teal-300">
                    Home
                </Link>

                <Link to="/products" className="hover:text-teal-300">
                    Products
                </Link>

                {user ? (
                    <>
                        {user.role === "CUSTOMER" && (
                            <>
                                <Link to="/products">Shop</Link>
                                <Link to="/my-orders">My orders</Link>
                                <Link to="/cart">Cart</Link>
                                <Link to="/wishlist">Wishlist</Link>
                            </>
                        )}
                        {user.role === "ADMIN" && (
                            <Link to="/admin">Dashboard</Link>
                        )}

                        <span className="font-medium">
                            Hi, {user.fullName}
                        </span>

                        <button
                            onClick={handleLogout}
                            className="hover:text-white/70 cursor-pointer"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="hover:text-white/70">
                        Login
                    </Link>
                )}
            </div>

        </nav>
    );
}

export default Navbar;