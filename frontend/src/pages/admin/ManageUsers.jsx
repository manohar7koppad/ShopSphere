import { useEffect, useState } from "react";
import { authApi } from "../../api/axios";

function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchUsers() {
            try {
                const response = await authApi.get("/users");
                setUsers(response.data);
            } catch {
                setError("Unable to load users.");
            } finally {
                setLoading(false);
            }
        }

        fetchUsers();
    }, []);

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-3xl font-bold text-[#4C1A42] mb-6">
                Manage Users
            </h1>

            {loading ? (
                <p>Loading users...</p>
            ) : error ? (
                <p className="text-red-600">{error}</p>
            ) : users.length === 0 ? (
                <p>No users found.</p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left">
                        <thead className="brand-gradient text-white">
                            <tr>
                                {["ID", "Full Name", "Email", "Role"].map(column => (
                                    <th key={column} className="p-4">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr
                                    key={user.id}
                                    className="border-b border-slate-200 hover:bg-slate-50"
                                >
                                    <td className="p-4">{user.id}</td>
                                    <td className="p-4">{user.fullName}</td>
                                    <td className="p-4">{user.email}</td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                            user.role === "ADMIN"
                                                ? "bg-purple-100 text-purple-800"
                                                : "bg-teal-100 text-teal-800"
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ManageUsers;