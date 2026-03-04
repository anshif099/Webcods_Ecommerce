import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addProduct, getProducts, deleteProduct, updateProduct, Product, getAllOrders, Order, updateOrderStatus } from "@/lib/db";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Trash2, Package, MapPin, Phone, Calendar } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuth } from "@/context/AuthContext";
import LocationPicker from "@/components/LocationPicker";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";


interface ProductForm {
    name: string;
    price: number;
    quantity: number;
    unit: string;
    image: string;
    image_ref1: string;
    image_ref2: string;
    image_ref3: string;
}

const Admin = () => {
    const { user, loading } = useAuth();
    const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<ProductForm>();
    const { toast } = useToast();
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    const fetchData = async () => {
        const [productsData, ordersData] = await Promise.all([
            getProducts(),
            getAllOrders()
        ]);
        setProducts(productsData);
        setOrders(ordersData);
    };

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const onSubmit = async (data: ProductForm) => {
        // ... (keep existing onSubmit logic)
        if (!user) {
            toast({ title: "Error", description: "You must be logged in to perform this action.", variant: "destructive" });
            return;
        }

        try {
            const images = [data.image_ref1, data.image_ref2, data.image_ref3].filter(url => url.length > 0);

            const productData = {
                name: data.name,
                price: Number(data.price),
                quantity: Number(data.quantity),
                unit: data.unit || "pcs",
                image: data.image,
                images: images,
            };

            if (editingId) {
                await updateProduct(editingId, productData);
                toast({ title: "Product Updated", description: `${data.name} updated successfully.` });
                setEditingId(null);
            } else {
                await addProduct(productData);
                toast({ title: "Product Added", description: `${data.name} added successfully.` });
            }

            reset();
            fetchData();
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to save product.",
                variant: "destructive",
            });
        }
    };

    const handleEdit = (product: Product) => {
        // ... (keep existing handleEdit logic)
        setEditingId(product.id || null);
        setValue("name", product.name);
        setValue("price", product.price);
        setValue("quantity", product.quantity);
        setValue("unit", product.unit);
        setValue("image", product.image);
        setValue("image_ref1", product.images[0] || "");
        setValue("image_ref2", product.images[1] || "");
        setValue("image_ref3", product.images[2] || "");
    };

    const handleDelete = async (id: string) => {
        // ... (keep existing handleDelete logic)
        if (!user) return;
        if (!confirm("Are you sure you want to delete this product?")) return;
        try {
            await deleteProduct(id);
            toast({ title: "Product Deleted", description: "Product has been removed." });
            fetchData();
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to delete product.", variant: "destructive" });
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    if (loading) return <div className="text-center py-10">Loading...</div>;

    if (!user) {
        return (
            <div className="container mx-auto py-10 px-4 text-center">
                <h1 className="text-2xl font-bold mb-4">Admin Access Required</h1>
                <p className="mb-4">Please log in to manage products.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 px-4 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8 font-playfair display-font">Admin Dashboard</h1>

            <Tabs defaultValue="products" className="w-full">
                <TabsList className="mb-8 grid w-full grid-cols-2">
                    <TabsTrigger value="products">Products</TabsTrigger>
                    <TabsTrigger value="orders">Orders</TabsTrigger>
                </TabsList>

                <TabsContent value="products">
                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle className="text-2xl font-bold">{editingId ? "Edit Product" : "Add New Product"}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Product Name</Label>
                                    <Input id="name" {...register("name", { required: "Name is required" })} />
                                    {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="price">Price (₹)</Label>
                                        <Input type="number" id="price" {...register("price", { required: "Price is required", min: 0 })} />
                                        {errors.price && <p className="text-red-500 text-sm">{errors.price.message}</p>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="quantity">Quantity</Label>
                                            <Input type="number" id="quantity" {...register("quantity", { required: "Quantity is required", min: 0 })} />
                                            {errors.quantity && <p className="text-red-500 text-sm">{errors.quantity.message}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="unit">Unit</Label>
                                            <select
                                                id="unit"
                                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                {...register("unit")}
                                            >
                                                <option value="pcs">pcs</option>
                                                <option value="g">g</option>
                                                <option value="kg">kg</option>
                                                <option value="ml">ml</option>
                                                <option value="L">L</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="image">Main Image URL</Label>
                                    <Input id="image" placeholder="https://example.com/image.jpg" {...register("image", { required: "Main image is required" })} />
                                    {errors.image && <p className="text-red-500 text-sm">{errors.image.message}</p>}
                                </div>

                                <div className="space-y-4 border p-4 rounded-md bg-gray-50">
                                    <Label>Reference Images (Optional)</Label>
                                    <Input placeholder="Reference Image URL 1" {...register("image_ref1")} />
                                    <Input placeholder="Reference Image URL 2" {...register("image_ref2")} />
                                    <Input placeholder="Reference Image URL 3" {...register("image_ref3")} />
                                </div>

                                <div className="flex gap-4">
                                    <Button type="submit" className="flex-1" disabled={isSubmitting}>
                                        {isSubmitting ? "Saving..." : (editingId ? "Update Product" : "Add Product")}
                                    </Button>
                                    {editingId && (
                                        <Button type="button" variant="outline" onClick={cancelEdit}>
                                            Cancel
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <h2 className="text-xl font-bold">Product List</h2>
                        <div className="grid gap-4">
                            {products.map((product) => (
                                <Card key={product.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded" />
                                        <div>
                                            <h3 className="font-semibold">{product.name}</h3>
                                            <p className="text-sm text-gray-500">₹{product.price} - {product.quantity} {product.unit}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="icon" onClick={() => handleEdit(product)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="destructive" size="icon" onClick={() => product.id && handleDelete(product.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="orders">
                    {orders.length === 0 ? (
                        <div className="text-center text-gray-500 py-10">
                            <Package className="mx-auto h-12 w-12 mb-4 opacity-50" />
                            <p>No orders found.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <AdminOrderCard key={order.id} order={order} onUpdate={fetchData} />
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );

};


// Separate component for handling order state individually
function AdminOrderCard({ order, onUpdate }: { order: Order, onUpdate: () => void }) {
    const { toast } = useToast();
    const [location, setLocation] = useState(order.currentLocation || "");
    const [otpInput, setOtpInput] = useState("");
    const [updating, setUpdating] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);

    const handleLocationSelect = (lat: number, lng: number, address: string) => {
        setLocation(address);
        setIsMapOpen(false);
    };

    const handleStatusUpdate = async (newStatus: Order['status']) => {
        setUpdating(true);
        try {
            let otp = undefined;
            if (newStatus === 'delivered' && order.otp) {
                if (otpInput !== order.otp) {
                    toast({ title: "Invalid OTP", description: "Please enter the correct OTP from the customer.", variant: "destructive" });
                    setUpdating(false);
                    return;
                }
            }
            if (newStatus === 'shipped' && newStatus !== order.status) {
                // ...
            }

            let finalOtp = order.otp;
            if (newStatus === 'shipped' && !order.otp) {
                const generated = Math.floor(100000 + Math.random() * 900000).toString();
                finalOtp = generated;
                toast({ title: "OTP Generated", description: `OTP for delivery: ${generated}` });
            }

            await updateOrderStatus(order.userId, order.id!, newStatus, location, finalOtp);
            toast({ title: "Order Updated", description: `Status changed to ${newStatus}` });
            onUpdate();
        } catch (e) {
            console.error(e);
            toast({ title: "Error", variant: "destructive" });
        } finally {
            setUpdating(false);
        }
    };

    // simplified update logic for MVP
    const updateStatus = async (status: Order['status']) => {
        if (status === 'delivered' && otpInput !== order.otp) {
            toast({ title: "Invalid OTP", variant: "destructive" });
            return;
        }

        let newOtp = order.otp;

        await updateOrderStatus(order.userId, order.id!, status, location, newOtp);
        toast({ title: "Updated" });
        onUpdate();
    }

    return (
        <Card className="overflow-hidden">
            <Accordion type="single" collapsible>
                <AccordionItem value={order.id!} className="border-0">
                    <AccordionTrigger className="px-4 hover:bg-gray-50">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full text-left gap-2 sm:gap-4 pr-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${order.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                        order.status === 'delivered' ? 'bg-blue-100 text-blue-800' :
                                            order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {order.status.toUpperCase()}
                                    </span>
                                    <span className="text-sm font-medium">#{order.id?.slice(-6)}</span>
                                </div>
                                <p className="text-sm text-gray-600">{order.deliveryDetails.name}</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                                <div className="font-bold text-base">₹{order.totalAmount.toLocaleString()}</div>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="border-t bg-gray-50/50">
                        <div className="p-4 space-y-4">
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <div className="space-y-1">
                                    <h4 className="font-semibold flex items-center gap-2">
                                        <MapPin className="w-4 h-4" /> Delivery Address
                                    </h4>
                                    <p className="text-gray-600 pl-6">{order.deliveryDetails.address}</p>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-semibold flex items-center gap-2">
                                        <Phone className="w-4 h-4" /> Contact
                                    </h4>
                                    <p className="text-gray-600 pl-6">{order.deliveryDetails.phone}</p>
                                </div>
                            </div>

                            {/* Status Update Controls */}
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                <div className="bg-white p-4 rounded border space-y-4">
                                    <h4 className="font-bold">Update Status</h4>

                                    <div className="space-y-2">
                                        <Label>Current Location / Tracking Info</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                placeholder="e.g. Arrived at Hub, Out for Delivery"
                                            />
                                            <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
                                                <DialogTrigger asChild>
                                                    <Button variant="outline" size="icon" title="Select on Map">
                                                        <MapPin className="h-4 w-4" />
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="sm:max-w-[800px] h-[80vh] flex flex-col p-0">
                                                    <DialogHeader className="p-6 pb-2">
                                                        <DialogTitle>Select Current Location</DialogTitle>
                                                    </DialogHeader>
                                                    <div className="flex-1 relative w-full overflow-hidden">
                                                        <LocationPicker onConfirm={handleLocationSelect} onCancel={() => setIsMapOpen(false)} />
                                                    </div>
                                                </DialogContent>
                                            </Dialog>

                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => updateOrderStatus(order.userId, order.id!, order.status, location, order.otp).then(() => {
                                                    toast({ title: "Location Updated" });
                                                    onUpdate();
                                                })}
                                            >
                                                Update Loc
                                            </Button>
                                        </div>
                                    </div>

                                    {/* OTP Management */}
                                    <div className="space-y-2">
                                        <Label>Delivery OTP (Required for Delivery)</Label>
                                        <div className="flex gap-2 items-center">
                                            {order.otp ? (
                                                <div className="bg-gray-100 px-3 py-2 rounded font-mono font-bold tracking-widest text-lg">
                                                    {order.otp}
                                                </div>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => {
                                                        const code = Math.floor(100000 + Math.random() * 900000).toString();
                                                        updateOrderStatus(order.userId, order.id!, order.status, location, code).then(() => {
                                                            toast({ title: "OTP Generated", description: code });
                                                            onUpdate();
                                                        });
                                                    }}
                                                >
                                                    Generate OTP
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-2">
                                        {order.status === 'pending' && (
                                            <Button size="sm" onClick={() => updateStatus('confirmed')}>Confirm Order</Button>
                                        )}
                                        {order.status === 'confirmed' && (
                                            <Button size="sm" onClick={() => updateStatus('shipped')}>Mark Shipped</Button>
                                        )}
                                        {order.status === 'shipped' && (
                                            <div className="flex gap-2 items-center">
                                                <Input
                                                    placeholder="Enter Customer OTP"
                                                    value={otpInput}
                                                    onChange={(e) => setOtpInput(e.target.value)}
                                                    className="w-40"
                                                />
                                                <Button size="sm" onClick={() => updateStatus('delivered')}>
                                                    Verify & Deliver
                                                </Button>
                                            </div>
                                        )}
                                        <Button size="sm" variant="destructive" onClick={() => updateStatus('cancelled')}>Cancel</Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </Card>
    );
};

export default Admin;


