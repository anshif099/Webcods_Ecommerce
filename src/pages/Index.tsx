import React, { useState, useCallback, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DukaanLogo from "@/components/DukaanLogo";
import SplashScreen from "@/components/SplashScreen";
import ProfileMenu from "@/components/ProfileMenu";
import ProductCard from "@/components/ProductCard";
import { getProducts, Product } from "@/lib/db";
import { Link } from "react-router-dom";

const Index = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const handleSplashFinish = useCallback(() => setShowSplash(false), []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products", error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      <div className="flex min-h-screen flex-col bg-background">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border px-4 py-4 md:py-6">
          <div className="w-10" /> {/* Spacer for centering */}
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-10 border-foreground/20 bg-background"
              readOnly
            />
          </div>
          <div className="w-10 flex justify-end">
            <ProfileMenu />
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-8">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-lg">
              <p className="text-muted-foreground">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="bg-foreground px-6 py-10">
          <div className="mx-auto flex max-w-md flex-col items-center gap-6">
            <DukaanLogo variant="light" className="w-20 h-20" />
            <div className="flex gap-4">
              <Link to="/">
                <Button
                  variant="ghost"
                  className="text-background hover:text-background/80 hover:bg-transparent text-sm tracking-wide"
                >
                  Home
                </Button>
              </Link>
              <Link to="/wishlist">
                <Button
                  variant="ghost"
                  className="text-background hover:text-background/80 hover:bg-transparent text-sm tracking-wide"
                >
                  Wishlist
                </Button>
              </Link>
              <Link to="/cart">
                <Button
                  variant="ghost"
                  className="text-background hover:text-background/80 hover:bg-transparent text-sm tracking-wide"
                >
                  Cart
                </Button>
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Index;
