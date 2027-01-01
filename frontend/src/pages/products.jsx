import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";

function Products() {

    const [searchParams, setSearchParams] = useSearchParams();

    const urlCategoryId = searchParams.get("categoryId") || "";
    const hasCategoryFromUrl = Boolean(urlCategoryId);

    const [savedFilters] = useState(() => {
        try {
            return JSON.parse(
                sessionStorage.getItem("productFilters")
            ) || {};
        } catch {
            return {};
        }
    });

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [page, setPage] = useState(
        hasCategoryFromUrl ? 0 : savedFilters.page ?? 0
    );
    const [totalPages, setTotalPages] = useState(0);

    const [searchInput, setSearchInput] = useState(
        hasCategoryFromUrl ? "" : savedFilters.keyword ?? ""
    );
    const [keyword, setKeyword] = useState(
        hasCategoryFromUrl ? "" : savedFilters.keyword ?? ""
    );

    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState(
        urlCategoryId || savedFilters.categoryId || ""
    );

    const [direction, setDirection] = useState(
        hasCategoryFromUrl ? "default" : savedFilters.direction ?? "default"
    );

    const [minPrice, setMinPrice] = useState(
        hasCategoryFromUrl ? "" : savedFilters.priceRange?.min ?? ""
    );
    const [maxPrice, setMaxPrice] = useState(
        hasCategoryFromUrl ? "" : savedFilters.priceRange?.max ?? ""
    );

    const [priceRange, setPriceRange] = useState(
        hasCategoryFromUrl
            ? { min: "", max: "" }
            : savedFilters.priceRange ?? { min: "", max: "" }
    );

    const [priceError, setPriceError] = useState("");

    useEffect(() => {
        sessionStorage.setItem("productFilters", JSON.stringify({
            page,
            keyword,
            categoryId,
            direction,
            priceRange
        }));
    }, [page, keyword, categoryId, direction, priceRange]);

    useEffect(() => {
        const controller = new AbortController();

        api.get("/products/filter", {
            params: {
                page: page,
                size: 12,
                keyword: keyword || undefined,
                categoryId: categoryId || undefined,
                direction: direction,
                minPrice: priceRange.min || undefined,
                maxPrice: priceRange.max || undefined
            }, signal: controller.signal
        })
            .then(response => {
                if (controller.signal.aborted) return;

                setProducts(response.data.content);
                setTotalPages(response.data.totalPages);
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError("Failed to load products");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [page, keyword, categoryId, direction, priceRange]);

    useEffect(() => {
        api.get("/categories")
            .then(response => {
                setCategories(response.data);
            })
            .catch(error => {
                console.error("Failed to load categories", error);
            });
    }, []);

    useEffect(() => {
        if (!urlCategoryId) return;

        setSearchInput("");
        setKeyword("");

        setDirection("default");

        setMinPrice("");
        setMaxPrice("");

        setPriceRange({ min: "", max: "" });

        setPriceError("");
        setError("");
        setPage(0);
        setLoading(true);

    }, [urlCategoryId]);

    function handlePageChange(newPage) {
        if (newPage === page) return;

        setLoading(true);
        setError("");
        setPage(newPage);
    }

    function handleSearch(event) {
        event.preventDefault();

        const value = searchInput.trim();

        if (value === keyword && page === 0) return;

        setLoading(true);
        setError("");
        setPage(0);
        setKeyword(value);
    }

    function handleCategoryChange(event) {
        const selectedCategory = event.target.value;

        setLoading(true);
        setError("");
        setCategoryId(selectedCategory);
        setPage(0);

        const nextParams = new URLSearchParams(searchParams);

        if (selectedCategory) {
            nextParams.set("categoryId", selectedCategory);
        } else {
            nextParams.delete("categoryId");
        }

        setSearchParams(nextParams, { replace: true });
    }

    function handleSortChange(event) {
        setLoading(true);
        setError("");
        setDirection(event.target.value);
        setPage(0);
    }

    function handlePriceFilter(event) {
        event.preventDefault();

        if (minPrice !== "" && maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)) {
            setPriceError("Minimum price cannot exceed maximum price");
            return;
        }

        setPriceError("");
        setLoading(true);
        setError("");
        setPage(0);

        setPriceRange({
            min: minPrice,
            max: maxPrice
        });
    }

    function handleResetFilters() {
        setSearchInput("");
        setKeyword("");
        setCategoryId("");
        setDirection("default");

        setMinPrice("");
        setMaxPrice("");
        setPriceRange({ min: "", max: "" });

        setPriceError("");
        setError("");
        setLoading(true);
        setPage(0);

        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("categoryId");
        setSearchParams(nextParams, { replace: true });
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">
                Explore Products
            </h1>

            <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8">

            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-4">

            <form onSubmit={handleSearch} className="flex gap-3 mb-6">

                <input
                    type="search"
                    placeholder="Search products..."
                    value={searchInput}
                    onChange={event => setSearchInput(event.target.value)}
                    className="border border-slate-300 rounded-lg px-4 py-3 w-full max-w-md"
                />

                <button
                    type="submit"
                    className="brand-button text-white px-6 py-3 rounded-lg cursor-pointer"
                >
                    Search
                </button>

            </form>

            <select
                aria-label="Filter by category"
                value={categoryId}
                onChange={handleCategoryChange}
                className="border border-slate-300 rounded-lg px-4 py-3 mb-6 cursor-pointer"
            >
                <option value="">All Categories</option>

                {categories.map(category => (
                    <option key={category.id} value={category.id}>
                        {category.name}
                    </option>
                ))}
            </select>

            <select
                aria-label="Sort products by price"
                value={direction}
                onChange={handleSortChange}
                className="border border-slate-300 rounded-lg px-4 py-3 mb-6 cursor-pointer"
            >
                <option value="default">Default</option>
                <option value="asc">Price: Low to High</option>
                <option value="desc">Price: High to Low</option>
            </select>
            </div> 

            <form onSubmit={handlePriceFilter}
                className="flex flex-wrap items-center gap-3 mb-6">

                <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={e => setMinPrice(e.target.value)}
                    className="border border-slate-300 rounded-lg p-3 w-32"
                />

                <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    className="border border-slate-300 rounded-lg p-3 w-32"
                />

                    <button type="submit"
                        className="brand-button text-white px-6 py-3 rounded-lg cursor-pointer">
                        Apply
                    </button>
                    <button
                        type="button"
                        onClick={handleResetFilters}
                        className="border border-[#4C1A42] text-[#4C1A42] hover:bg-[#4C1A42] hover:text-white transition-colors duration-300 px-6 py-3 rounded-lg cursor-pointer"
                    >
                        Reset
                    </button>

                {priceError && (
                    <p className="text-red-600">{priceError}</p>
                )}

            </form>
            </section>
            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p>{error}</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}

            <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
            />
        </div>
    );
}

export default Products;