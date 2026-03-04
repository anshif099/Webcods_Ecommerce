import React, { useEffect, useState } from "react";
import { getProducts, Product } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Wishlist = () => {
    const { wishlist } = useWishlist();
    const { user, loading: authLoading } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [dataLoading, setDataLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            const allProducts = await getProducts();
            const wishlistProducts = allProducts.filter(p => p.id && wishlist.includes(p.id));
            setProducts(wishlistProducts);
            setDataLoading(false);
        };

        if (user && !authLoading) {
            fetchProducts();
        } else if (!authLoading) {
            setDataLoading(false);
        }
    }, [wishlist, user, authLoading]);

    if (authLoading || (user && dataLoading)) return <div className="text-center py-10">Loading...</div>;

    if (!user) {
        return (
            <div className="container mx-auto py-10 px-4 text-center">
                <h1 className="text-2xl font-bold mb-4">Wishlist</h1>
                <p className="mb-4">Please log in to view your wishlist.</p>
                <Link to="/">
                    <Button>Go Home</Button>
                </Link>
            </div>
        );
    }



    return (
        <div className="container mx-auto py-10 px-4">
            <Button variant="ghost" className="mb-4" onClick={() => navigate(-1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>
            <h1 className="text-3xl font-bold mb-8 text-center font-playfair display-font">My Wishlist</h1>
            {products.length === 0 ? (
                <div className="text-center text-gray-500">
                    <p>Your wishlist is empty.</p>
                    <Link to="/">
                        <Button variant="link" className="mt-2">Browse Products</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
