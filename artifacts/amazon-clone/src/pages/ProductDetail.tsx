import React, { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ShoppingCart, Package, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Layout } from "@/components/Layout";
import { StarRating } from "@/components/StarRating";
import { useGetProduct, useListProductReviews, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function ProductDetail({ params }: { params: { id: string } }) {
  const [quantity, setQuantity] = useState(1);
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(Number(params.id));
  const { data: reviews } = useListProductReviews(Number(params.id));
  const addToCart = useAddToCart();

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate(
      { data: { productId: product.id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast.success(`${product.name} added to cart`);
        },
        onError: () => toast.error("Failed to add to cart"),
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="aspect-square rounded-xl bg-muted animate-pulse" />
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-6 rounded bg-muted animate-pulse" style={{ width: `${80 - i * 10}%` }} />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
          <h2 className="text-xl font-bold mb-2">Product not found</h2>
          <Link href="/products">
            <Button variant="outline" className="mt-4">Browse products</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link href="/products">
          <Button variant="ghost" className="mb-6 gap-2 text-muted-foreground -ml-2">
            <ArrowLeft className="w-4 h-4" /> Back to products
          </Button>
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted/30 p-8 group">
            {product.badge && (
              <Badge className="absolute top-4 left-4 z-10 bg-accent text-accent-foreground">
                {product.badge}
              </Badge>
            )}
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground/40 text-xl font-bold">
                No Image
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-5">
            <div>
              {product.brand && (
                <Link href={`/products?search=${encodeURIComponent(product.brand)}`}>
                  <p className="text-sm font-semibold text-primary hover:underline mb-1">{product.brand}</p>
                </Link>
              )}
              <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">{product.name}</h1>
            </div>

            <div className="flex items-center gap-3">
              <StarRating rating={product.rating} count={product.reviewCount} />
            </div>

            <Separator />

            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold text-foreground">${product.price.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-muted-foreground line-through mb-1">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                  <Badge className="bg-destructive/10 text-destructive border-destructive/20 mb-1">
                    -{discount}%
                  </Badge>
                </>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-2">
              {product.inStock ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium text-green-600">
                    In Stock {product.stockCount != null && product.stockCount <= 10 ? `— Only ${product.stockCount} left!` : ""}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-destructive" />
                  <span className="text-sm font-medium text-destructive">Out of Stock</span>
                </>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-3">
              <div className="flex items-center border rounded-md overflow-hidden">
                <button
                  className="px-3 py-2 text-lg font-bold hover:bg-muted transition-colors disabled:opacity-50"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  −
                </button>
                <span className="px-4 py-2 text-sm font-semibold min-w-[3rem] text-center border-x">
                  {quantity}
                </span>
                <button
                  className="px-3 py-2 text-lg font-bold hover:bg-muted transition-colors disabled:opacity-50"
                  onClick={() => setQuantity((q) => Math.min(product.stockCount != null ? product.stockCount : 99, q + 1))}
                  disabled={quantity >= (product.stockCount != null ? product.stockCount : 99)}
                >
                  +
                </button>
              </div>
              <Button
                size="lg"
                className="flex-1 gap-2"
                onClick={handleAddToCart}
                disabled={!product.inStock || addToCart.isPending}
              >
                <ShoppingCart className="w-5 h-5" />
                {addToCart.isPending ? "Adding..." : "Add to Cart"}
              </Button>
            </div>

            {/* Delivery info */}
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/30 border">
              <Package className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold">Free Delivery</p>
                <p className="text-xs text-muted-foreground">Order within 2 hours for same-day dispatch</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        {reviews && reviews.length > 0 && (
          <div className="mt-16">
            <Separator className="mb-8" />
            <h2 className="text-xl font-bold mb-6">Customer Reviews</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {reviews.map((review) => (
                <div key={review.id} className="p-5 rounded-xl border bg-muted/20">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-sm text-foreground">{review.author}</p>
                      {review.verified && (
                        <Badge variant="secondary" className="text-[10px] mt-1">Verified Purchase</Badge>
                      )}
                    </div>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="font-semibold text-sm mb-1">{review.title}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
