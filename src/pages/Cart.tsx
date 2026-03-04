import React, { useEffect, useState } from "react";
import { getProducts, Product, placeOrder } from "@/lib/db";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Minus, Plus, Trash2, MapPin, Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import LocationPicker from "@/components/LocationPicker";

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
    const { user, loading: authLoading } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [cartItems, setCartItems] = useState<{ product: Product; quantity: number }[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { toast } = useToast();

    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [checkoutDetails, setCheckoutDetails] = useState({
        name: "",
        phone: "",
        address: "",
        locationLink: ""
    });

    useEffect(() => {
        const fetchProducts = async () => {
            const allProducts = await getProducts();
            setProducts(allProducts);
            setLoading(false);
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        if (products.length > 0) {
            const items = Object.entries(cart).map(([productId, quantity]) => {
                const product = products.find((p) => p.id === productId);
                return product ? { product, quantity } : null;
            }).filter((item): item is { product: Product; quantity: number } => item !== null);
            setCartItems(items);
        }
    }, [cart, products]);

    useEffect(() => {
        if (user) {
            setCheckoutDetails(prev => ({
                ...prev,
                name: user.displayName || "",
            }));
        }
    }, [user]);

    const handleQuantityChange = async (productId: string, newQuantity: number) => {
        if (newQuantity < 1) return;
        await updateQuantity(productId, newQuantity);
    };

    const handleLocationConfirm = (lat: number, lng: number, address: string) => {
        const link = `https://www.google.com/maps?q=${lat},${lng}`;
        setCheckoutDetails((prev) => ({
            ...prev,
            locationLink: link,
            address: address ? `${address}\n(Location: ${link})` : `(Location: ${link})`
        }));
        setIsMapOpen(false);
        toast({ title: "Location Selected", description: "Your location and address have been updated." });
    };

    const handlePlaceOrder = async () => {
        if (!user) return;
        if (!checkoutDetails.name || !checkoutDetails.phone || !checkoutDetails.address) {
            toast({ title: "Missing Information", description: "Please fill in all details.", variant: "destructive" });
            return;
        }

        setPlacingOrder(true);
        try {
            const totalAmount = cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
            const items = cartItems.map(item => ({
                productId: item.product.id!,
                quantity: item.quantity,
                price: item.product.price
            }));

            await placeOrder(user.uid, {
                items,
                totalAmount,
                deliveryDetails: checkoutDetails
            });

            await clearCart();
            setPlacingOrder(false);
            setIsCheckoutOpen(false);
            toast({ title: "Order Placed!", description: "Your order has been placed successfully." });
            navigate("/");
        } catch (error) {
            console.error("Error placing order: ", error);
            setPlacingOrder(false);
            toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" });
        }
    };

    const totalAmount = cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);

    if (authLoading || loading) return <div className="text-center py-10">Loading...</div>;

    if (!user) {
        return (
            <div className="container mx-auto py-10 px-4 text-center">
                <Button variant="ghost" className="mb-4 absolute top-4 left-4" onClick={() => navigate(-1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <h1 className="text-2xl font-bold mb-4 mt-10">Cart</h1>
                <p className="mb-4">Please log in to view your cart.</p>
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
            <h1 className="text-3xl font-bold mb-8 text-center font-playfair display-font">My Cart</h1>

            {cartItems.length === 0 ? (
                <div className="text-center text-gray-500">
                    <p>Your cart is empty.</p>
                    <Link to="/">
                        <Button variant="link" className="mt-2">Browse Products</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid gap-8 md:grid-cols-3">
                    <div className="md:col-span-2 space-y-4">
                        {cartItems.map(({ product, quantity }) => (
                            <div key={product.id} className="flex gap-4 border p-4 rounded-lg items-center">
                                <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-md" />
                                <div className="flex-1">
                                    <h3 className="font-semibold">{product.name}</h3>
                                    <p className="text-sm text-gray-500">₹{product.price.toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(product.id!, quantity - 1)}>
                                        <Minus className="h-3 w-3" />
                                    </Button>
                                    <span className="w-8 text-center">{quantity}</span>
                                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(product.id!, quantity + 1)}>
                                        <Plus className="h-3 w-3" />
                                    </Button>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeFromCart(product.id!)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        ))}
                    </div>

                    <div className="md:col-span-1">
                        <div className="border p-6 rounded-lg sticky top-4">
                            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                            <div className="flex justify-between mb-2">
                                <span>Subtotal</span>
                                <span>₹{totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="border-t my-4"></div>
                            <div className="flex justify-between font-bold text-lg mb-6">
                                <span>Total</span>
                                <span>₹{totalAmount.toLocaleString()}</span>
                            </div>
                            <Button className="w-full" size="lg" onClick={() => setIsCheckoutOpen(true)}>Checkout</Button>
                        </div>
                    </div>
                </div>
            )}

            <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Checkout</DialogTitle>
                        <DialogDescription>
                            Enter your delivery details to place the order.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={checkoutDetails.name}
                                onChange={(e) => setCheckoutDetails({ ...checkoutDetails, name: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                value={checkoutDetails.phone}
                                onChange={(e) => setCheckoutDetails({ ...checkoutDetails, phone: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                value={checkoutDetails.address}
                                onChange={(e) => setCheckoutDetails({ ...checkoutDetails, address: e.target.value })}
                            />
                        </div>
                        <Button type="button" variant="outline" onClick={() => setIsMapOpen(true)}>
                            <MapPin className="mr-2 h-4 w-4" />
                            Select Location on Map
                        </Button>
                        {checkoutDetails.locationLink && (
                            <p className="text-xs text-green-600 truncate">
                                Location set: {checkoutDetails.locationLink}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button onClick={handlePlaceOrder} disabled={placingOrder}>
                            {placingOrder && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirm Order
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
                <DialogContent className="sm:max-w-4xl h-[80vh] sm:h-[600px] flex flex-col p-0 overflow-hidden">
                    <DialogHeader className="p-6 pb-2">
                        <DialogTitle>Select Delivery Location</DialogTitle>
                        <DialogDescription>
                            Click on the map to pin your exact location.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex-1 min-h-0 relative">
                        <LocationPicker onConfirm={handleLocationConfirm} onCancel={() => setIsMapOpen(false)} />
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Cart;
