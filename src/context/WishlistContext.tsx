import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getWishlist, toggleWishlist as dbToggleWishlist } from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";

interface WishlistContextType {
    wishlist: string[];
    toggleItem: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState<string[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        if (user) {
            getWishlist(user.uid).then(setWishlist);
        } else {
            setWishlist([]);
        }
    }, [user]);

    const toggleItem = async (productId: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "Please login to add items to wishlist.", variant: "destructive" });
            return;
        }

        try {
            const added = await dbToggleWishlist(user.uid, productId);
            if (added) {
                setWishlist((prev) => [...prev, productId]);
                toast({ title: "Added to Wishlist", description: "Product added to your wishlist." });
            } else {
                setWishlist((prev) => prev.filter((id) => id !== productId));
                toast({ title: "Removed from Wishlist", description: "Product removed from your wishlist." });
            }
        } catch (error) {
            console.error("Error toggling wishlist:", error);
            toast({ title: "Error", description: "Failed to update wishlist.", variant: "destructive" });
        }
    };

    return (
        <WishlistContext.Provider value={{ wishlist, toggleItem }}>
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (context === undefined) {
        throw new Error("useWishlist must be used within a WishlistProvider");
    }
    return context;
};
