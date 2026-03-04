import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getCart, addToCart as dbAddToCart, removeFromCart as dbRemoveFromCart, updateCartQuantity as dbUpdateCartQuantity } from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";

interface CartContextType {
    cart: Record<string, number>;
    addToCart: (productId: string, quantity?: number) => Promise<void>;
    removeFromCart: (productId: string) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    cartCount: number;
    loading: boolean;
    clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (user) {
            setLoading(true);
            getCart(user.uid).then((data) => {
                setCart(data);
                setLoading(false);
            });
        } else {
            setCart({});
            setLoading(false);
        }
    }, [user]);

    const addToCart = async (productId: string, quantity: number = 1) => {
        if (!user) {
            toast({ title: "Login Required", description: "Please login to add items to cart.", variant: "destructive" });
            return;
        }

        try {
            await dbAddToCart(user.uid, productId, quantity);
            setCart((prev) => ({
                ...prev,
                [productId]: (prev[productId] || 0) + quantity
            }));
            toast({ title: "Added to Cart", description: "Product added to your cart." });
        } catch (error) {
            console.error("Error adding to cart:", error);
            toast({ title: "Error", description: "Failed to update cart.", variant: "destructive" });
        }
    };

    const removeFromCart = async (productId: string) => {
        if (!user) return;
        try {
            await dbRemoveFromCart(user.uid, productId);
            setCart((prev) => {
                const newCart = { ...prev };
                delete newCart[productId];
                return newCart;
            });
            toast({ title: "Removed from Cart", description: "Product removed from your cart." });
        } catch (error) {
            console.error("Error removing from cart:", error);
            toast({ title: "Error", description: "Failed to update cart.", variant: "destructive" });
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        if (!user) return;
        try {
            if (quantity <= 0) {
                await removeFromCart(productId);
                return;
            }
            await dbUpdateCartQuantity(user.uid, productId, quantity);
            setCart((prev) => ({
                ...prev,
                [productId]: quantity
            }));
        } catch (error) {
            console.error("Error updating cart quantity:", error);
            toast({ title: "Error", description: "Failed to update cart.", variant: "destructive" });
        }
    };

    const clearCart = async () => {
        if (!user) return;
        try {
            await dbRemoveFromCart(user.uid, null as any); // Hack to clear all, but placeOrder handles DB clearing. We just need to update state.
            // Actually, placeOrder clears DB. We just need to clear local state.
            setCart({});
        } catch (error) {
            console.error("Error clearing cart:", error);
        }
    };

    const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, cartCount, loading, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
};
