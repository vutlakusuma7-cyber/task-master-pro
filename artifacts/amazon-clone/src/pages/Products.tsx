import React, { useState } from "react";
import { useSearch } from "wouter";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";

export default function Products() {
  const rawSearch = useSearch();
  const params = new URLSearchParams(rawSearch);

  const [search, setSearch] = useState(params.get("search") ?? "");
  const [sort, setSort] = useState<string>("newest");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    params.get("categoryId") ? Number(params.get("categoryId")) : undefined
  );
  const [featuredOnly] = useState(params.get("featured") === "true");

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({
    search: search || undefined,
    categoryId: selectedCategory,
    sort: sort === "newest" ? undefined : (sort as "price_asc" | "price_desc" | "rating_desc"),
    featured: featuredOnly || undefined,
  });

  const hasFilters = !!search || !!selectedCategory;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {featuredOnly ? "Featured Products" : "All Products"}
              </h1>
              {products && (
                <p className="text-sm text-muted-foreground mt-1">
                  {products.length} result{products.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>

          {/* Filters bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-8"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <Select
              value={selectedCategory ? String(selectedCategory) : "all"}
              onValueChange={(v) => setSelectedCategory(v === "all" ? undefined : Number(v))}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="rating_desc">Top Rated</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-muted-foreground"
                onClick={() => { setSearch(""); setSelectedCategory(undefined); }}
              >
                <X className="w-4 h-4" /> Clear
              </Button>
            )}
          </div>

          {/* Active filters */}
          {(search || selectedCategory) && (
            <div className="flex flex-wrap gap-2">
              {search && (
                <Badge variant="secondary" className="gap-1">
                  Search: "{search}"
                  <button onClick={() => setSearch("")}><X className="w-3 h-3" /></button>
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="gap-1">
                  {categories?.find((c) => c.id === selectedCategory)?.name}
                  <button onClick={() => setSelectedCategory(undefined)}><X className="w-3 h-3" /></button>
                </Badge>
              )}
            </div>
          )}

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <SlidersHorizontal className="w-12 h-12 text-muted-foreground/40 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground text-sm mb-4">Try adjusting your search or filters</p>
              <Button variant="outline" onClick={() => { setSearch(""); setSelectedCategory(undefined); }}>
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
