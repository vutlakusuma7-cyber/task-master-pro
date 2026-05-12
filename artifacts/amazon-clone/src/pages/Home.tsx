import React from "react";
import { Link } from "wouter";
import { ArrowRight, Zap, Shield, Truck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";

const CATEGORY_ICONS: Record<string, string> = {
  electronics: "💻",
  books: "📚",
  clothing: "👕",
  "home-kitchen": "🏠",
  "sports-outdoors": "⚽",
  beauty: "✨",
};

export default function Home() {
  const { data: featured } = useListProducts({ featured: true });
  const { data: allProducts } = useListProducts({});
  const { data: categories } = useListCategories();

  const deals = allProducts?.filter((p) => p.originalPrice && p.originalPrice > p.price).slice(0, 4) ?? [];

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <Badge className="mb-4 bg-accent text-accent-foreground hover:bg-accent">
            Free shipping on orders over $35
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Everything you need,{" "}
            <span className="text-primary">delivered fast</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Millions of products. Unbeatable prices. Shop electronics, books, fashion, home goods, and more.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products">
              <Button size="lg" className="gap-2 px-8">
                Shop Now <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/products?featured=true">
              <Button size="lg" variant="outline" className="gap-2 px-8">
                <Star className="w-4 h-4 text-amber-500" /> Top Picks
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-y bg-muted/20 py-6 px-4">
        <div className="container mx-auto grid grid-cols-3 md:grid-cols-3 gap-4 max-w-3xl">
          {[
            { icon: Truck, label: "Fast Delivery", sub: "2-day on eligible items" },
            { icon: Shield, label: "Buyer Protection", sub: "Safe & secure checkout" },
            { icon: Zap, label: "Best Prices", sub: "Guaranteed low prices" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex flex-col items-center gap-1 text-center">
              <Icon className="w-6 h-6 text-primary" />
              <p className="text-sm font-semibold text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground hidden sm:block">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-foreground">Shop by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/products?categoryId=${cat.id}`}>
                <Card className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30 group">
                  <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                    <span className="text-3xl">{CATEGORY_ICONS[cat.slug] ?? "🛍️"}</span>
                    <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{cat.productCount} items</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featured && featured.length > 0 && (
        <section className="py-12 px-4 bg-muted/20">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Featured Products</h2>
              <Link href="/products?featured=true">
                <Button variant="ghost" className="gap-1 text-primary">
                  View all <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Deals */}
      {deals.length > 0 && (
        <section className="py-12 px-4">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Today's Deals</h2>
              <Link href="/products">
                <Button variant="ghost" className="gap-1 text-primary">
                  See all deals <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {deals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
