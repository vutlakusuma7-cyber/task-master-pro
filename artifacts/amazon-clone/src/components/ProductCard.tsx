import React from "react";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { StarRating } from "./StarRating";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to product detail
    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast.success("Added to cart");
        },
        onError: () => {
          toast.error("Failed to add to cart");
        }
      }
    );
  };

  return (
    <Link href={`/products/${product.id}`} className="group h-full">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-md border-border/50 hover:border-primary/20">
        <div className="relative aspect-square overflow-hidden bg-muted/30 p-4">
          {product.badge && (
            <Badge className="absolute top-2 left-2 z-10 bg-accent text-accent-foreground hover:bg-accent">
              {product.badge}
            </Badge>
          )}
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/5 rounded-md text-primary/40 font-medium">
              ShopNow
            </div>
          )}
        </div>
        <CardContent className="flex flex-col flex-1 p-4 gap-2">
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
            {product.categoryName}
          </div>
          <h3 className="font-semibold text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="mt-auto pt-2 flex flex-col gap-2">
            <StarRating rating={product.rating} count={product.reviewCount} />
            <div className="flex items-center justify-between">
              <div className="flex items-end gap-2">
                <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-muted-foreground line-through mb-0.5">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
              <Button 
                size="icon" 
                variant="secondary" 
                className="rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleAddToCart}
                disabled={!product.inStock || addToCart.isPending}
              >
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </div>
            {!product.inStock && (
              <span className="text-xs text-destructive font-medium mt-1">Out of stock</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
