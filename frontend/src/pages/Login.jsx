import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";

function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await login(email, password);

            navigate(
                user.role === "ADMIN" ? "/admin" : "/products",
                { replace: true }
            );
        } catch (error) {
            setError(
                error.response?.status === 401
                    ? "Invalid email or password"
                    : "Unable to log in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-6">

            <form onSubmit={handleLogin}
                className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                    Welcome back
                </h1>

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 mt-2 mb-5"
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 mt-2 mb-5"
                />

                {error && (
                    <p role="alert" className="text-red-600 mb-4">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="brand-button w-full text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>

                <p className="text-center mt-5">
                    New to ShopSphere?{" "}
                    <Link to="/register" className="text-[#007C80] font-semibold">
                        Create Account
                    </Link>
                </p>

            </form>
        </div>
    );
}

export default Login;