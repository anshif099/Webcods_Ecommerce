import { db } from "./firebase";
import { ref, set, push, get, child, remove, update } from "firebase/database";

export interface Product {
    id?: string;
    name: string;
    price: number;
    quantity: number;
    unit: string;
    image: string;
    images: string[];
}

const COLLECTION_NAME = "products";

export const addProduct = async (product: Omit<Product, "id">) => {
    try {
        const newProductRef = push(ref(db, COLLECTION_NAME));
        await set(newProductRef, product);
        return newProductRef.key;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
};

export const getProducts = async (): Promise<Product[]> => {
    try {
        const dbRef = ref(db);
        const snapshot = await get(child(dbRef, COLLECTION_NAME));
        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.keys(data).map((key) => ({
                id: key,
                ...data[key],
            }));
        } else {
            return [];
        }
    } catch (e) {
        console.error("Error getting documents: ", e);
        throw e;
    }
};

export const deleteProduct = async (id: string) => {
    try {
        await remove(ref(db, `${COLLECTION_NAME}/${id}`));
    } catch (e) {
        console.error("Error deleting document: ", e);
        throw e;
    }
};

export const updateProduct = async (id: string, product: Partial<Product>) => {
    try {
        const productRef = ref(db, `${COLLECTION_NAME}/${id}`);
        await update(productRef, product);
    } catch (e) {
        console.error("Error updating document: ", e);
        throw e;
    }
};

export const getWishlist = async (userId: string): Promise<string[]> => {
    try {
        const snapshot = await get(ref(db, `users/${userId}/wishlist`));
        if (snapshot.exists()) {
            return Object.keys(snapshot.val());
        }
        return [];
    } catch (e) {
        console.error("Error getting wishlist: ", e);
        return [];
    }
};

export const toggleWishlist = async (userId: string, productId: string) => {
    try {
        const wishlistRef = ref(db, `users/${userId}/wishlist/${productId}`);
        const snapshot = await get(wishlistRef);
        if (snapshot.exists()) {
            await remove(wishlistRef);
            return false; // Removed
        } else {
            await set(wishlistRef, true);
            return true; // Added
        }
    } catch (e) {
        console.error("Error toggling wishlist: ", e);
        throw e;
    }
};

export const getCart = async (userId: string): Promise<Record<string, number>> => {
    try {
        const snapshot = await get(ref(db, `users/${userId}/cart`));
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return {};
    } catch (e) {
        console.error("Error getting cart: ", e);
        return {};
    }
};

export const addToCart = async (userId: string, productId: string, quantity: number = 1) => {
    try {
        const cartRef = ref(db, `users/${userId}/cart/${productId}`);
        const snapshot = await get(cartRef);
        let currentQuantity = 0;
        if (snapshot.exists()) {
            currentQuantity = snapshot.val();
        }
        await set(cartRef, currentQuantity + quantity);
    } catch (e) {
        console.error("Error adding to cart: ", e);
        throw e;
    }
};

export const removeFromCart = async (userId: string, productId: string) => {
    try {
        await remove(ref(db, `users/${userId}/cart/${productId}`));
    } catch (e) {
        console.error("Error removing from cart: ", e);
        throw e;
    }
};

export const updateCartQuantity = async (userId: string, productId: string, quantity: number) => {
    try {
        if (quantity <= 0) {
            await removeFromCart(userId, productId);
            return;
        }
        await set(ref(db, `users/${userId}/cart/${productId}`), quantity);
    } catch (e) {
        console.error("Error updating cart quantity: ", e);
        throw e;
    }
};

export interface Order {
    id?: string;
    userId: string;
    items: { productId: string; quantity: number; price: number }[];
    totalAmount: number;
    status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
    currentLocation?: string;
    otp?: string;
    createdAt: number;
    deliveryDetails: {
        name: string;
        phone: string;
        address: string;
        locationLink?: string;
    };
    trackingHistory?: Record<string, TrackingEvent>;
}

export interface TrackingEvent {
    status: string;
    location: string;
    timestamp: number;
    message?: string;
}

export const placeOrder = async (userId: string, orderData: Omit<Order, 'id' | 'userId' | 'createdAt' | 'status'>) => {
    try {
        const orderRef = push(ref(db, `orders/${userId}`));
        const newOrder: Order = {
            ...orderData,
            userId,
            status: 'pending',
            createdAt: Date.now(),
        };
        await set(orderRef, newOrder);
        // Clear cart after successful order
        await remove(ref(db, `users/${userId}/cart`));
        return orderRef.key;
    } catch (e) {
        console.error("Error placing order: ", e);
        throw e;
    }
};

export const updateOrderStatus = async (userId: string, orderId: string, status: Order['status'], currentLocation?: string, otp?: string) => {
    try {
        const updates: Partial<Order> = { status };
        if (currentLocation) updates.currentLocation = currentLocation;
        if (otp) updates.otp = otp;

        await update(ref(db, `orders/${userId}/${orderId}`), updates);

        // Add to tracking history
        const newEvent: TrackingEvent = {
            status,
            location: currentLocation || "",
            timestamp: Date.now()
        };
        await push(ref(db, `orders/${userId}/${orderId}/trackingHistory`), newEvent);
    } catch (e) {
        console.error("Error updating order status: ", e);
        throw e;
    }
};

export const getOrders = async (userId: string): Promise<Order[]> => {
    try {
        const snapshot = await get(ref(db, `orders/${userId}`));
        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.keys(data).map((key) => ({
                id: key,
                ...data[key],
            })).sort((a, b) => b.createdAt - a.createdAt); // Newest first
        }
        return [];
    } catch (e) {
        console.error("Error getting orders: ", e);
        return [];
    }
};

export const getAllOrders = async (): Promise<Order[]> => {
    try {
        const snapshot = await get(ref(db, 'orders'));
        if (snapshot.exists()) {
            const data = snapshot.val();
            let allOrders: Order[] = [];

            // Iterate through each user's orders
            Object.keys(data).forEach(userId => {
                const userOrders = data[userId];
                Object.keys(userOrders).forEach(orderId => {
                    allOrders.push({
                        id: orderId,
                        ...userOrders[orderId]
                    });
                });
            });

            return allOrders.sort((a, b) => b.createdAt - a.createdAt);
        }
        return [];
    } catch (e) {
        console.error("Error getting all orders: ", e);
        return [];
    }
};
