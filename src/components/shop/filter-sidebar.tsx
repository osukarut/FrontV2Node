'use client';

import { useState, useEffect, useMemo } from "react";
import { FilterX, ChevronRight, LayoutGrid, Tag, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CategoryTree, type CategoryRaw } from "@/components/shop/category-tree";
import { Badge } from "@/components/ui/badge";

interface FilterSidebarProps {
    categories: CategoryRaw[];
    selectedCategory: string;
    onCategoryChange: (id: string) => void;
    priceRange: [number, number];
    onPriceChange: (range: [number, number]) => void;
    maxAvailablePrice: number;
    activeFiltersCount: number;
    onReset: () => void;
}

export function FilterSidebar({
    categories,
    selectedCategory,
    onCategoryChange,
    priceRange,
    onPriceChange,
    maxAvailablePrice,
    activeFiltersCount,
    onReset
}: FilterSidebarProps) {
    const [localPrice, setLocalPrice] = useState<[number, number]>(priceRange);

    // Sincronizar localPrice cuando priceRange cambie desde fuera
    useEffect(() => {
        setLocalPrice(priceRange);
    }, [priceRange]);

    const handleSliderChange = (val: number[]) => {
        setLocalPrice([Math.round(val[0]), Math.round(val[1])]);
    };

    const handleSliderCommit = (val: number[]) => {
        onPriceChange([Math.round(val[0]), Math.round(val[1])]);
    };

    const selectedCategoryName = useMemo(() => {
        if (selectedCategory === "all") return null;
        return categories.find(c => c.category_id.toString() === selectedCategory)?.name;
    }, [selectedCategory, categories]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    <h3 className="font-bold text-sm text-slate-900 uppercase tracking-widest">Filtros Avanzados</h3>
                </div>
                {activeFiltersCount > 0 && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="h-8 px-2 text-xs text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                        Limpiar todo
                    </Button>
                )}
            </div>

            {/* Badges de Filtros Activos */}
            {activeFiltersCount > 0 && (
                <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    {selectedCategory !== "all" && (
                        <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 flex items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-bold">
                            <LayoutGrid className="h-3 w-3" />
                            {selectedCategoryName}
                        </Badge>
                    )}
                    {(priceRange[0] > 0 || priceRange[1] < maxAvailablePrice) && (
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100 flex items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-bold">
                            <Tag className="h-3 w-3" />
                            ${Math.round(priceRange[0])} - ${Math.round(priceRange[1])}
                        </Badge>
                    )}
                </div>
            )}

            <Accordion type="multiple" defaultValue={["category", "price"]} className="w-full">
                {/* Accordion: Categoría */}
                <AccordionItem value="category" className="border-none">
                    <AccordionTrigger className="hover:no-underline py-3 px-1">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            Explorar Especialidades
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-6 px-1">
                        <CategoryTree
                            categories={categories}
                            selectedId={selectedCategory}
                            onSelect={onCategoryChange}
                        />
                    </AccordionContent>
                </AccordionItem>

                {/* Accordion: Precio */}
                <AccordionItem value="price" className="border-none">
                    <AccordionTrigger className="hover:no-underline py-3 px-1">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
                            Rango de Precio
                        </span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-6 pb-6 px-4">
                        <div className="space-y-8">
                            <Slider
                                min={0}
                                max={maxAvailablePrice}
                                step={1}
                                value={[localPrice[0], localPrice[1]]}
                                onValueChange={handleSliderChange}
                                onValueCommit={handleSliderCommit}
                                className="mt-2"
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Mínimo</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                        <Input
                                            type="number"
                                            value={localPrice[0]}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value) || 0;
                                                const newPrice: [number, number] = [val, localPrice[1]];
                                                setLocalPrice(newPrice);
                                                onPriceChange(newPrice);
                                            }}
                                            className="h-10 pl-7 text-xs bg-slate-50 border-slate-200 rounded-xl font-bold"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Máximo</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                        <Input
                                            type="number"
                                            value={localPrice[1]}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value) || 0;
                                                const newPrice: [number, number] = [localPrice[0], val];
                                                setLocalPrice(newPrice);
                                                onPriceChange(newPrice);
                                            }}
                                            className="h-10 pl-7 text-xs bg-slate-50 border-slate-200 rounded-xl font-bold"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
