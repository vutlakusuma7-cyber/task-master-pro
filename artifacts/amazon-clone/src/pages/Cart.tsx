import React from "react";
import { Link } from "wouter";
import { ShoppingCart, Trash2, ArrowLeft, ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Layout } from "@/components/Layout";
import {
  useGetCart,
  useUpdateCartItem,
  useRemoveFromCart,
  useClearCart,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function Cart() {
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const clearCart = useClearCart();

  const items = Array.isArray(cart) ? cart : [];
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 35 ? 0 : 4.99;
  const total = subtotal + shipping;

  const handleQtyChange = (id: number, quantity: number) => {
    if (quantity < 1) return;
    updateItem.mutate(
      { id, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleRemove = (id: number) => {
    removeItem.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast.success("Item removed");
        },
      }
    );
  };

  const handleClear = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast.success("Cart cleared");
      },
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Shopping Cart</h1>
          {items.length > 0 && (
            <span className="text-muted-foreground text-sm">({items.length} item{items.length !== 1 ? "s" : ""})</span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ShoppingCart className="w-16 h-16 text-muted-foreground/30 mb-6" />
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some items to get started!</p>
            <Link href="/products">
              <Button size="lg" className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.length > 1 && (
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive gap-1"
                    onClick={handleClear}
                    disabled={clearCart.isPending}
                  >
                    <Trash2 className="w-4 h-4" /> Clear cart
                  </Button>
                </div>
              )}

              {items.map((item) => (
                <div key={item.id} className="flex gap-4 p-4 rounded-xl border bg-card">
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted/40 flex-shrink-0">
                    {item.productImageUrl ? (
                      <img
                        src={item.productImageUrl}
                        alt={item.productName}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/40 text-xs">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.productId}`}>
                      <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2">
                        {item.productName}
                      </h3>
                    </Link>
                    <p className="text-lg font-bold text-foreground mt-1">${item.price.toFixed(2)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border rounded-md overflow-hidden">
                        <button
                          className="px-2.5 py-1 hover:bg-muted transition-colors font-bold disabled:opacity-50"
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updateItem.isPending}
                        >
                          −
                        </button>
                        <span className="px-3 py-1 text-sm font-semibold border-x min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          className="px-2.5 py-1 hover:bg-muted transition-colors font-bold disabled:opacity-50"
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                          disabled={updateItem.isPending}
                        >
                          +
                        </button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive gap-1"
                        onClick={() => handleRemove(item.id)}
                        disabled={removeItem.isPending}
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </Button>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}

              <Link href="/products">
                <Button variant="outline" className="gap-2 mt-2">
                  <ArrowLeft className="w-4 h-4" /> Continue Shopping
                </Button>
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="rounded-xl border bg-card p-6 sticky top-24">
                <h2 className="font-bold text-lg mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                      {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Add ${(35 - subtotal).toFixed(2)} more to get free shipping
                    </p>
                  )}
                  <Separator />
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <Button size="lg" className="w-full mt-6 gap-2">
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground justify-center">
                  <Package className="w-3.5 h-3.5" />
                  Secure checkout guaranteed
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
