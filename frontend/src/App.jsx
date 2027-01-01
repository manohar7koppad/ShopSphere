import { Route, Routes } from "react-router";
import Home from "./pages/home";
import Products from "./pages/products";
import MainLayout from "./layouts/MainLayout";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import ProtectedRoute from "./components/ProtectedRoute";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageProducts from "./pages/admin/ManageProducts";
import AddProduct from "./pages/admin/AddProduct";
import EditProduct from "./pages/admin/EditProduct";
import ManageCategories from "./pages/admin/ManageCategories";
import AddCategory from "./pages/admin/AddCategory";
import EditCategory from "./pages/admin/EditCategory";
import ManageOrders from "./pages/admin/ManageOrders";
import ManageUsers from "./pages/admin/ManageUsers";
import MyOrders from "./pages/MyOrders";


function App() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetails />} />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute allowedRole="CUSTOMER" />}>
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/my-orders" element={<MyOrders />} />
                </Route>

                <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/products" element={<ManageProducts />} />
                    <Route path="/admin/products/new" element={<AddProduct />} />
                    <Route path="/admin/products/:id/edit" element={<EditProduct />} />
                    <Route path="/admin/categories" element={<ManageCategories />} />
                    <Route path="/admin/categories/new" element={<AddCategory />} />
                    <Route path="/admin/categories/:id/edit" element={<EditCategory />} />
                    <Route path="/admin/orders" element={<ManageOrders />} />
                    <Route path="/admin/users" element={<ManageUsers />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;