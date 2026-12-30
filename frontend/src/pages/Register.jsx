import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api/axios";

function Register() {
    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", {
                fullName,
                email,
                password
            });

            navigate("/login", { replace: true });

        } catch (error) {
            setError(
                error.response?.status === 409
                    ? "Email already registered"
                    : "Registration failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-6">

            <form onSubmit={handleRegister}
                className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                    Create Account
                </h1>

                <label htmlFor="fullName">Full Name</label>
                <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    required
                    autoComplete="name"
                    className="w-full border rounded-lg p-3 mt-2 mb-4"
                />

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full border rounded-lg p-3 mt-2 mb-4"
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={15}
                    maxLength={72}
                    autoComplete="new-password"
                    className="w-full border rounded-lg p-3 mt-2"
                />

                <p className="text-sm text-slate-500 mt-1 mb-4">
                    Minimum 15 characters
                </p>

                {error && (
                    <p role="alert" className="text-red-600 mb-4">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="brand-button w-full text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
                >
                    {loading ? "Creating account..." : "Register"}
                </button>

                <p className="text-center mt-5">
                    Already registered?{" "}
                    <Link to="/login" className="text-[#007C80] font-semibold">
                        Login
                    </Link>
                </p>

            </form>
        </div>
    );
}

export default Register;