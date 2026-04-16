"use client";

import { useState, useEffect, useMemo, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProductGrid, type Product } from "@/components/products/product-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, FilterX, Search, ChevronLeft, ChevronRight, X, Building2, SlidersHorizontal } from "lucide-react";
import { CategoryTree, type CategoryRaw } from "@/components/shop/category-tree";
import { QuickViewModal } from "@/components/shop/quick-view-modal";

import { FilterSidebar } from "@/components/shop/filter-sidebar";

const API = `${process.env.NEXT_PUBLIC_API_URL}/api/v1`;
const ITEMS_PER_PAGE = 20;

export default function ShopPageContent({
    layout = 'classic',
    initialProducts,
    initialCategories
}: {
    layout?: string,
    initialProducts?: Product[],
    initialCategories?: CategoryRaw[]
}) {
    // ─── Data ────────────────────────────────────────────────
    const [products, setProducts] = useState<Product[]>(initialProducts || []);
    const [categories, setCategories] = useState<CategoryRaw[]>(initialCategories || []);
    const [totalProducts, setTotalProducts] = useState(initialProducts?.length || 0);
    const [loading, setLoading] = useState(false);

    // ─── Filtros ─────────────────────────────────────────────
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get('q') || "";

    const [selectedCategory, setSelectedCategory] = useState("all");
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
    const [maxAvailablePrice, setMaxAvailablePrice] = useState(100000);
    const [sortParam, setSortParam] = useState("best_selling");
    const [searchTerm, setSearchTerm] = useState(initialQuery);
    const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);

    // ─── Paginación ──────────────────────────────────────────
    const [page, setPage] = useState(1);

    // ─── Quick View ──────────────────────────────────────────
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    // ─── Search suggestions ──────────────────────────────────
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    // ─── Fetch data based on filters ─────────────────────────
    const fetchFilteredProducts = useCallback(async () => {
        setLoading(true);
        try {
            const skip = (page - 1) * ITEMS_PER_PAGE;
            let url = `${API}/inventory/?skip=${skip}&limit=${ITEMS_PER_PAGE}&sort=${sortParam}`;

            if (selectedCategory !== "all") url += `&category_id=${selectedCategory}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;
            if (priceRange[0] > 0) url += `&min_price=${priceRange[0]}`;
            if (priceRange[1] < maxAvailablePrice) url += `&max_price=${priceRange[1]}`;

            const res = await fetch(url);
            const data = await res.json();
            
            // La API ahora devuelve { products: [], total: number }
            const rawProducts = Array.isArray(data) ? data : (data.products || []);
            const total = typeof data.total === 'number' ? data.total : rawProducts.length;

            const formatted: Product[] = rawProducts.map((p: any) => ({
                id: p.id.toString(),
                name: p.name,
                price: p.price,
                image_url: p.image_url,
                imageId: p.sku,
                category: p.category_id?.toString(),
                is_offer: p.is_offer,
                offer_price: p.offer_price,
                description: p.description,
                stock: p.stock,
                has_iva: p.has_iva,
                images: p.images || [],
            }));

            setProducts(formatted);
            setTotalProducts(total);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [page, selectedCategory, debouncedSearch, priceRange, sortParam, maxAvailablePrice]);

    useEffect(() => {
        fetchFilteredProducts();
    }, [fetchFilteredProducts]);

    // Initial category and max price fetch
    useEffect(() => {
        // Fetch categories
        fetch(`${API}/categories/`)
            .then(res => res.json())
            .then(setCategories)
            .catch(console.error);

        // Fetch max price
        fetch(`${API}/inventory/max-price`)
            .then(res => res.json())
            .then(data => {
                const max = Math.ceil(data.max_price);
                setMaxAvailablePrice(max);
                setPriceRange([0, max]);
            })
            .catch(err => console.error("Error fetching max price:", err));
    }, []);

    // ─── Debounce search ─────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
        return () => clearTimeout(t);
    }, [searchTerm]);

    // Update search when URL changes
    useEffect(() => {
        const q = searchParams.get('q');
        if (q !== null && q !== searchTerm) {
            setSearchTerm(q);
        }
    }, [searchParams]);

    // Reset page when filters change
    useEffect(() => { setPage(1); }, [selectedCategory, priceRange, sortParam, debouncedSearch]);

    // ─── Gather all descendant IDs for a category ────────────
    const getCategoryAndDescendantIds = useCallback((catId: string): Set<string> => {
        const ids = new Set<string>();
        ids.add(catId);
        const addChildren = (parentId: string) => {
            for (const c of categories) {
                const pid = c.parent_category_id?.toString();
                if (pid === parentId) {
                    const cid = c.category_id.toString();
                    ids.add(cid);
                    addChildren(cid); // recursive N levels
                }
            }
        };
        addChildren(catId);
        return ids;
    }, [categories]);

    // ─── Filtered + sorted products ──────────────────────────
    // Usamos el nombre 'filtered' para que el resto del JSX siga funcionando
    const filtered = products;

    // ─── Paginación ──────────────────────────────────────────
    const totalPages = Math.max(1, Math.ceil(totalProducts / ITEMS_PER_PAGE));
    const paginated = filtered; // Alias para claridad si se usa en otros sitios

    // ─── Search suggestions ──────────────────────────────────
    const suggestions = useMemo(() => {
        if (!searchTerm.trim() || searchTerm.length < 2) return [];
        const q = searchTerm.toLowerCase();
        return products
            .filter(p => p.name.toLowerCase().includes(q))
            .slice(0, 6);
    }, [searchTerm, products]);

    // Close suggestions on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // ─── Quick View handlers ─────────────────────────────────
    const openQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setQuickViewOpen(true);
    };

    const resetFilters = () => {
        setSelectedCategory("all");
        setPriceRange([0, maxAvailablePrice]);
        setSortParam("best_selling");
        setSearchTerm("");
    };

    const activeFiltersCount = (selectedCategory !== "all" ? 1 : 0) + (priceRange[0] > 0 || priceRange[1] < maxAvailablePrice ? 1 : 0) + (debouncedSearch ? 1 : 0);

    return (
        <div className={layout === 'vektor' ? "bg-[#050505] text-white min-h-screen" : "bg-slate-50 min-h-screen"}>
            {/* ── Header barra de búsqueda ── */}
            <div className={layout === 'vektor' ? "bg-[#0a0a0c] border-b border-blue-900/20 sticky top-0 z-30" : "bg-white border-b border-slate-100 sticky top-0 z-30"}>
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-primary">
                            <Building2 className="h-5 w-5" />
                            <span className="font-bold text-lg hidden lg:inline">Catálogo</span>
                        </div>

                        {/* Search bar con sugerencias */}
                        <div ref={searchRef} className="flex-1 max-w-lg relative">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Buscar productos, SKU..."
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setShowSuggestions(true); }}
                                    onFocus={() => setShowSuggestions(true)}
                                    className="pl-9 pr-8 h-10 bg-slate-50 border-slate-200 rounded-xl focus:ring-primary/20 text-sm"
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => { setSearchTerm(""); setShowSuggestions(false); }}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Dropdown de sugerencias */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                                    {suggestions.map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => {
                                                setSearchTerm(s.name);
                                                setShowSuggestions(false);
                                            }}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors text-left"
                                        >
                                            <Search className="h-3 w-3 text-slate-300 flex-shrink-0" />
                                            <div className="min-w-0">
                                                <p className="text-sm text-slate-800 truncate font-medium">
                                                    {highlightMatch((s as any).name, searchTerm)}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-mono">{(s as any).imageId}</p>
                                            </div>
                                            <span className="ml-auto text-xs font-bold text-slate-500 flex-shrink-0">
                                                ${((s as any).is_offer && (s as any).offer_price ? (s as any).offer_price : (s as any).price).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Ordenar */}
                        <Select value={sortParam} onValueChange={setSortParam}>
                            <SelectTrigger className="w-[160px] bg-slate-50 border-slate-200 h-10 rounded-xl text-sm hidden sm:flex">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="best_selling">Más Vendidos</SelectItem>
                                <SelectItem value="price_asc">Precio ↑</SelectItem>
                                <SelectItem value="price_desc">Precio ↓</SelectItem>
                                <SelectItem value="name_asc">A → Z</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Contador */}
                        <span className="text-xs text-slate-400 hidden xl:block whitespace-nowrap font-medium">
                            {totalProducts} producto{totalProducts !== 1 && "s"} encontrados
                        </span>

                        {/* Botón Filtros Mobile */}
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setShowMobileFilters(!showMobileFilters)}
                            className={`md:hidden rounded-xl h-10 w-10 ${activeFiltersCount > 0 ? "bg-primary/5 border-primary/30 text-primary" : ""}`}
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* ── Cuerpo ── */}
            <div className="container mx-auto px-4 py-4 sm:py-6">
                <div className="flex gap-10 relative">

                    {/* Filtros Mobile (Drawer style) */}
                    {showMobileFilters && (
                        <div className="md:hidden fixed inset-0 z-[100] bg-white p-6 animate-in slide-in-from-bottom duration-300 overflow-y-auto">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xl font-black uppercase tracking-tighter">Filtros</h3>
                                <Button variant="ghost" size="icon" onClick={() => setShowMobileFilters(false)} className="rounded-full bg-slate-100">
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            <FilterSidebar
                                categories={categories}
                                selectedCategory={selectedCategory}
                                onCategoryChange={(id) => { setSelectedCategory(id); setShowMobileFilters(false); }}
                                priceRange={priceRange}
                                onPriceChange={setPriceRange}
                                maxAvailablePrice={maxAvailablePrice}
                                activeFiltersCount={activeFiltersCount}
                                onReset={resetFilters}
                            />

                            <div className="sticky bottom-0 left-0 right-0 pt-8 pb-4 bg-gradient-to-t from-white via-white to-transparent">
                                <Button className="w-full h-14 rounded-2xl font-bold shadow-xl shadow-primary/20" onClick={() => setShowMobileFilters(false)}>
                                    Ver {filtered.length} Resultados
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Sidebar izquierdo (Desktop) */}
                    <aside className="w-64 flex-shrink-0 hidden md:block">
                        <div className="sticky top-[84px]">
                            <FilterSidebar
                                categories={categories}
                                selectedCategory={selectedCategory}
                                onCategoryChange={setSelectedCategory}
                                priceRange={priceRange}
                                onPriceChange={setPriceRange}
                                maxAvailablePrice={maxAvailablePrice}
                                activeFiltersCount={activeFiltersCount}
                                onReset={resetFilters}
                            />
                        </div>
                    </aside>

                    {/* Contenido principal */}
                    <main className="flex-1 min-w-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-32 text-primary">
                                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                                <p className="text-muted-foreground font-medium animate-pulse">Sincronizando catálogo...</p>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[3rem] border border-slate-100 border-dashed">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                    <FilterX className="h-10 w-10 text-slate-300" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">No encontramos resultados</h3>
                                <p className="text-slate-500 max-w-xs mb-8">Intenta ajustar tus filtros o buscar algo diferente.</p>
                                <Button variant="outline" onClick={resetFilters} className="rounded-xl px-8 h-12">
                                    Borrar Filtros
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Grid de productos */}
                                <div className="animate-in fade-in duration-500">
                                    <ProductGrid products={paginated} onQuickView={openQuickView} />
                                </div>

                                {/* ── Paginación ── */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-2 mt-16 pb-12">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={page <= 1}
                                            onClick={() => { setPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                            className={`h-11 w-11 p-0 rounded-xl transition-all ${page <= 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-primary hover:text-white"}`}
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </Button>

                                        {generatePageNumbers(page, totalPages).map((n, i) =>
                                            n === "..." ? (
                                                <span key={`dots-${i}`} className="text-slate-400 text-sm px-1 font-bold">…</span>
                                            ) : (
                                                <Button
                                                    key={n}
                                                    variant={page === n ? "default" : "outline"}
                                                    size="sm"
                                                    onClick={() => setPage(n as number)}
                                                    className={`h-11 w-11 p-0 rounded-xl text-sm font-black ${page === n ? "shadow-lg shadow-primary/30" : "border-slate-200"}`}
                                                >
                                                    {n}
                                                </Button>
                                            )
                                        )}

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={page >= totalPages}
                                            onClick={() => { setPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                            className={`h-11 w-11 p-0 rounded-xl transition-all ${page >= totalPages ? "opacity-30 cursor-not-allowed" : "hover:bg-primary hover:text-white"}`}
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>

            {/* Quick View Modal */}
            <QuickViewModal
                product={quickViewProduct}
                open={quickViewOpen}
                onClose={() => { setQuickViewOpen(false); setQuickViewProduct(null); }}
            />
        </div>
    );
}

// ─── Helpers ─────────────────────────────────────────────────

/** Highlight search match in text */
function highlightMatch(text: string, query: string) {
    if (!query.trim()) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
        <>
            {text.slice(0, idx)}
            <span className="text-primary font-bold">{text.slice(idx, idx + query.length)}</span>
            {text.slice(idx + query.length)}
        </>
    );
}

/** Generate pagination numbers with ellipsis */
function generatePageNumbers(current: number, total: number): (number | string)[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages: (number | string)[] = [1];

    if (current > 3) pages.push("...");

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (current < total - 2) pages.push("...");
    pages.push(total);

    return pages;
}
