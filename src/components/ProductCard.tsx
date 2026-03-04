import React, { useState, useEffect } from "react";
import { Product } from "@/lib/db";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Heart, ShoppingCart } from "lucide-react";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
    product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { wishlist, toggleItem } = useWishlist();
    const { addToCart } = useCart();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(product.image);

    const isWishlisted = product.id ? wishlist.includes(product.id) : false;

    useEffect(() => {
        if (isOpen) {
            setSelectedImage(product.image);
        }
    }, [isOpen, product.image]);

    const toggleWishlist = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (product.id) {
            await toggleItem(product.id);
        }
    };

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (product.id) {
            await addToCart(product.id, 1);
        }
    };

    const allImages = [product.image, ...product.images].filter(Boolean);

    return (
        <>
            <Card
                className="w-full max-w-sm overflow-hidden transition-all hover:shadow-lg cursor-pointer group"
                onClick={() => setIsOpen(true)}
            >
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 rounded-full bg-white/80 hover:bg-white text-gray-600 hover:text-red-500"
                        onClick={toggleWishlist}
                    >
                        <Heart className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                    </Button>
                </div>

                <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                        <CardTitle className="text-lg font-semibold line-clamp-1">{product.name}</CardTitle>
                        <span className="text-lg font-bold">₹{product.price.toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-500">Available: {product.quantity} {product.unit}</p>
                </CardHeader>

                <CardFooter className="p-4 pt-2 flex gap-2">
                    <Button className="flex-1" onClick={handleAddToCart}>
                        <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                    </Button>
                </CardFooter>
            </Card>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-2xl overflow-y-auto max-h-[90vh]">
                    <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-4">
                            <div className="aspect-square relative overflow-hidden rounded-lg border bg-gray-100">
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition-all duration-300"
                                />
                            </div>
                            {allImages.length > 1 && (
                                <Carousel className="w-full max-w-xs mx-auto">
                                    <CarouselContent>
                                        {allImages.map((img, index) => (
                                            <CarouselItem key={index} className="basis-1/3">
                                                <div className="p-1">
                                                    <div
                                                        className={`aspect-square items-center justify-center p-1 rounded-md border bg-gray-50 cursor-pointer hover:border-primary transition-all ${selectedImage === img ? 'border-primary ring-2 ring-primary ring-offset-1' : ''}`}
                                                        onClick={() => setSelectedImage(img)}
                                                    >
                                                        <img src={img} alt={`View ${index + 1}`} className="h-full w-full object-cover rounded-sm" />
                                                    </div>
                                                </div>
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <CarouselPrevious />
                                    <CarouselNext />
                                </Carousel>
                            )}
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold">{product.name}</h2>
                                <p className="text-3xl font-bold text-primary mt-2">₹{product.price.toLocaleString()}</p>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Details</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="text-gray-500">Availability</div>
                                    <div className="font-medium text-green-600">In Stock</div>
                                    <div className="text-gray-500">Quantity</div>
                                    <div>{product.quantity} {product.unit}</div>
                                </div>
                            </div>

                            <div className="pt-6 flex gap-4">
                                <Button className="flex-1 w-full" size="lg" onClick={(e) => { handleAddToCart(e); setIsOpen(false); }}>
                                    <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                                </Button>
                                <Button size="lg" variant="outline" onClick={(e) => { toggleWishlist(e); }}>
                                    <Heart className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default ProductCard;
