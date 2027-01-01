import { Link } from "react-router";
import {
    ArrowRight,
    Laptop,
    Shirt,
    Sparkles,
    Armchair,
    ShoppingBasket,
    Tags
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

function getCategoryIcon(name) {
    const value = name.toLowerCase();

    if (value.includes("electronic") || value.includes("laptop")) {
        return Laptop;
    }

    if (value.includes("shirt") || value.includes("cloth") || value.includes("fashion")) {
        return Shirt;
    }

    if (value.includes("beauty") || value.includes("fragrance")) {
        return Sparkles;
    }

    if (value.includes("furniture") || value.includes("home")) {
        return Armchair;
    }

    if (value.includes("grocery") || value.includes("food") || value.includes("kitchen")) {
        return ShoppingBasket;
    }

    return Tags;
}

function Home() {

    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loadingFeatured, setLoadingFeatured] = useState(true);

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await api.get("/categories");
                setCategories(response.data);
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            } finally {
                setLoadingCategories(false);
            }
        }

        fetchCategories();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        api.get("/products/filter", {
            params: {
                page: 0,
                size: 4
            },
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setFeaturedProducts(response.data.content);
                }
            })
            .catch(error => {
                if (!controller.signal.aborted) {
                    console.error("Failed to load featured products", error);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoadingFeatured(false);
                }
            });

        return () => controller.abort();
    }, []);

    return (
        <div>
            <section
                className="relative min-h-[calc(100vh-70px)] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: "url('/images/shop-home-hero.png')"
                }}
            >
                <div className="absolute inset-0 bg-black/55 md:bg-black/15" />

                <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 py-16 text-white">
                    <div className="max-w-md">
                        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-5">
                            Discover More.
                            <br />
                            Shop Smarter.
                        </h1>

                        <p className="text-lg text-white/90 mb-8">
                            Explore fashion, electronics, beauty,
                            home essentials and more, all in one place.
                        </p>

                        <Link
                            to="/products"
                            className="inline-flex items-center gap-3 bg-white text-[#4C1A42] hover:bg-[#007C80] hover:text-white px-7 py-3 rounded-lg font-semibold transition-colors duration-300"
                        >
                            Shop Now
                            <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">

                <div className="flex justify-between items-end mb-8">
                    <div>
                        <p className="text-[#007C80] font-semibold tracking-wider uppercase text-sm mb-2">
                            Explore Collections
                        </p>

                        <h2 className="text-3xl md:text-4xl font-bold text-[#4C1A42]">
                            Shop by Category
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Find exactly what you're looking for.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="hidden sm:flex items-center gap-2 text-[#007C80] font-semibold hover:text-[#4C1A42] transition-colors"
                    >
                        View All <ArrowRight size={18} />
                    </Link>
                </div>

                {loadingCategories ? (
                    <p className="text-slate-500">Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p className="text-slate-500">No categories available.</p>
                ) : (

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">

                        {categories.map(category => {
                            const CategoryIcon = getCategoryIcon(category.name);

                            return (
                                <Link
                                    key={category.id}
                                    to={`/products?categoryId=${category.id}`}
                                    className="group bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#4C1A42]/30 transition-all duration-300"
                                >

                                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F2EDF2] flex items-center justify-center group-hover:bg-[#4C1A42] transition-colors duration-300">

                                        <CategoryIcon
                                            size={30}
                                            className="text-[#4C1A42] group-hover:text-white transition-colors duration-300"
                                        />

                                    </div>

                                    <h3 className="font-bold text-[#4C1A42] mt-4 group-hover:text-[#007C80] transition-colors">
                                        {category.name}
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                        {category.description || "Explore our collection"}
                                    </p>

                                </Link>
                            );
                        })}

                    </div>
                )}

            </section>

            <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">

                <div className="flex justify-between items-end mb-8">

                    <div>
                        <p className="text-[#007C80] font-semibold tracking-wider uppercase text-sm mb-2">
                            Handpicked Collections
                        </p>

                        <h2 className="text-3xl md:text-4xl font-bold text-[#4C1A42]">
                            Featured Products
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Discover some of our favourite products.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="hidden sm:flex items-center gap-2 text-[#007C80] font-semibold hover:text-[#4C1A42] transition-colors"
                    >
                        View All <ArrowRight size={18} />
                    </Link>

                </div>

                {loadingFeatured ? (
                    <p className="text-slate-500">Loading products...</p>
                ) : featuredProducts.length === 0 ? (
                    <p className="text-slate-500">No products available.</p>
                ) : (

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                        {featuredProducts.map(product => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}

                    </div>

                )}

            </section>

            {/* Footer */}

            <footer className="bg-[#241629] text-white mt-16">

                <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <img
                                    src="/images/shopsphere-icon.png"
                                    alt="ShopSphere"
                                    className="w-11 h-11 bg-white rounded-lg p-1"
                                />

                                <h2 className="text-2xl font-bold">
                                    Shop<span className="text-[#00A6A6]">Sphere</span>
                                </h2>
                            </div>

                            <p className="text-slate-300 leading-relaxed max-w-sm">
                                Discover more, shop smarter. Explore a wide range
                                of products across fashion, electronics, beauty
                                and everyday essentials.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-5">
                                Explore
                            </h3>

                            <div className="flex flex-col gap-3 text-slate-300">

                                <Link to="/" className="hover:text-[#00A6A6] transition-colors">
                                    Home
                                </Link>

                                <Link to="/products" className="hover:text-[#00A6A6] transition-colors">
                                    All Products
                                </Link>

                                <Link to="/products" className="hover:text-[#00A6A6] transition-colors">
                                    Shop Categories
                                </Link>

                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold mb-5">
                                Your Account
                            </h3>

                            <div className="flex flex-col gap-3 text-slate-300">

                                <Link to="/login" className="hover:text-[#00A6A6] transition-colors">
                                    Login
                                </Link>

                                <Link to="/register" className="hover:text-[#00A6A6] transition-colors">
                                    Create Account
                                </Link>

                                <Link to="/cart" className="hover:text-[#00A6A6] transition-colors">
                                    Shopping Cart
                                </Link>

                                <Link to="/wishlist" className="hover:text-[#00A6A6] transition-colors">
                                    Wishlist
                                </Link>

                            </div>
                        </div>

                    </div>

                    <div className="border-t border-white/20 mt-10 pt-6 text-center">

                        <p className="text-sm text-slate-400">
                            © {new Date().getFullYear()} ShopSphere.
                            All rights reserved.
                        </p>

                        <p className="text-xs text-slate-500 mt-2">
                            Discover More. Shop Smarter.
                        </p>

                    </div>

                </div>

            </footer>
        </div>
    );
}

export default Home;