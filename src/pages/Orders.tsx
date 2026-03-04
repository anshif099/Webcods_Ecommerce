import React, { useEffect, useState } from "react";
import { getOrders, Order, getProducts, Product } from "@/lib/db";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, Calendar, MapPin, Phone } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const Orders = () => {
    const { user, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [products, setProducts] = useState<Record<string, Product>>({});
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                const [userOrders, allProducts] = await Promise.all([
                    getOrders(user.uid),
                    getProducts()
                ]);

                // Create a map of products for easy lookup
                const productMap: Record<string, Product> = {};
                allProducts.forEach(p => {
                    productMap[p.id!] = p;
                });

                setOrders(userOrders);
                setProducts(productMap);
            }
            setLoading(false);
        };
        fetchData();
    }, [user]);

    if (authLoading || loading) return <div className="text-center py-10">Loading orders...</div>;

    if (!user) {
        return (
            <div className="container mx-auto py-10 px-4 text-center">
                <Button variant="ghost" className="mb-4 absolute top-4 left-4" onClick={() => navigate(-1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <h1 className="text-2xl font-bold mb-4 mt-10">My Orders</h1>
                <p className="mb-4">Please log in to view your orders.</p>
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
            <h1 className="text-3xl font-bold mb-8 text-center font-playfair display-font">My Orders</h1>

            {orders.length === 0 ? (
                <div className="text-center text-gray-500">
                    <Package className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>You haven't placed any orders yet.</p>
                    <Link to="/">
                        <Button variant="link" className="mt-2">Start Shopping</Button>
                    </Link>
                </div>
            ) : (
                <div className="max-w-3xl mx-auto">
                    <Accordion type="single" collapsible className="w-full space-y-4">
                        {orders.map((order) => (
                            <AccordionItem key={order.id} value={order.id!} className="border rounded-lg px-4">
                                <AccordionTrigger className="hover:no-underline py-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full text-left gap-2 sm:gap-4 pr-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${order.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                order.status === 'delivered' ? 'bg-blue-100 text-blue-800' :
                                                    order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {order.status.toUpperCase()}
                                            </div>
                                            <span className="text-sm text-gray-500">#{order.id?.slice(-6)}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold">₹{order.totalAmount.toLocaleString()}</div>
                                            <div className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="pb-4">
                                    <div className="space-y-4 pt-2">
                                        {/* Order Items */}
                                        <div className="space-y-3">
                                            {order.items.map((item, index) => {
                                                const product = products[item.productId];
                                                return (
                                                    <div key={index} className="flex gap-3 items-center bg-gray-50 p-2 rounded">
                                                        {product && (
                                                            <img
                                                                src={product.image}
                                                                alt={product.name}
                                                                className="w-12 h-12 object-cover rounded"
                                                            />
                                                        )}
                                                        <div className="flex-1">
                                                            <p className="font-medium text-sm">
                                                                {product ? product.name : "Unknown Product"}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                ₹{item.price.toLocaleString()} x {item.quantity} {product?.unit}
                                                            </p>
                                                        </div>
                                                        <p className="font-medium text-sm">
                                                            ₹{(item.price * item.quantity).toLocaleString()}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="border-t pt-4 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <h4 className="font-semibold mb-2 flex items-center">
                                                    <MapPin className="w-4 h-4 mr-1" /> Delivery Address
                                                </h4>
                                                <p className="text-gray-600 whitespace-pre-line">
                                                    {order.deliveryDetails.address}
                                                </p>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold mb-2 flex items-center">
                                                    <Phone className="w-4 h-4 mr-1" /> Contact Info
                                                </h4>
                                                <p className="text-gray-600">
                                                    {order.deliveryDetails.name}<br />
                                                    {order.deliveryDetails.phone}
                                                </p>
                                            </div>
                                        </div>

                                        {/* OTP Display */}
                                        {order.status === 'shipped' && order.otp && (
                                            <div className="border-t pt-4 mt-4">
                                                <h4 className="font-semibold mb-2">Delivery OTP</h4>
                                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md inline-block">
                                                    <span className="text-sm text-blue-800 mr-2">Share this code with the delivery agent:</span>
                                                    <span className="text-lg font-bold font-mono tracking-wider">{order.otp}</span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Tracking History */}
                                        {order.trackingHistory && (
                                            <div className="border-t pt-4 mt-4">
                                                <h4 className="font-semibold mb-4">Tracking History</h4>
                                                <div className="space-y-0 pl-2">
                                                    {Object.values(order.trackingHistory)
                                                        .sort((a, b) => b.timestamp - a.timestamp)
                                                        .map((event, i, arr) => (
                                                            <div key={i} className="flex gap-4 relative pb-6 last:pb-0">
                                                                {/* Timeline Line */}
                                                                {i < arr.length - 1 && (
                                                                    <div className="absolute left-[5px] top-2 bottom-0 w-0.5 bg-gray-200" />
                                                                )}
                                                                {/* Dot */}
                                                                <div className={`w-3 h-3 rounded-full mt-1.5 z-10 ${i === 0 ? 'bg-blue-600 ring-4 ring-blue-100' : 'bg-gray-300'}`} />

                                                                <div>
                                                                    <p className={`text-sm font-medium ${i === 0 ? 'text-blue-600' : 'text-gray-700'}`}>
                                                                        {event.status.toUpperCase()}
                                                                    </p>
                                                                    {event.location && <p className="text-sm text-gray-600">{event.location}</p>}
                                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                                        {new Date(event.timestamp).toLocaleString()}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            )
            }
        </div >
    );
};

export default Orders;
