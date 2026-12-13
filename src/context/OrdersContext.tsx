import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import {useAuth} from './AuthContext';

export type OrderStatus = 'placed' | 'accepted' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentMethod = 'COD' | 'UPI' | 'ONLINE' | 'WHATSAPP';
export type PaymentStatus = 'pending' | 'paid';

export interface OrderLineItem {
  productId: string;
  nameMarathi: string;
  categoryLabel: string;
  size: string;
  selectedColour?: string;
  measurementsSummary?: string;
  quantity: number;
  price: number;
}

export interface CustomerOrderRecord {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  courierName: string;
  trackingId: string;
  totalAmount: number;
  items: OrderLineItem[];
  createdAtMs: number;
  createdAtLabel: string;
  isLocalOnly?: boolean;
}

export interface CustomerProfileData {
  name: string;
  phone: string;
  email: string;
  address: string;
  pincode: string;
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  totalAmount: number;
}

const LOCAL_ORDERS_KEY = 'tc_local_orders_v1';
const LOCAL_PROFILE_KEY = 'tc_local_profile_v1';

interface OrdersContextValue {
  orders: CustomerOrderRecord[];
  allAdminOrders: CustomerOrderRecord[];
  profile: CustomerProfileData;
  syncingOrders: boolean;
  saveProfile: (data: CustomerProfileData) => Promise<void>;
  placeOrder: (input: PlaceOrderInput) => Promise<CustomerOrderRecord>;
  updateOrderFulfillment: (
    orderId: string,
    patch: {
      status: OrderStatus;
      paymentStatus?: PaymentStatus;
      courierName?: string;
      trackingId?: string;
    },
  ) => Promise<void>;
  cancelMyOrder: (orderId: string) => Promise<void>;
}

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

function mapDocToOrder(id: string, data: Record<string, unknown>): CustomerOrderRecord {
  const createdTs = data.createdAt as {toMillis?: () => number} | undefined;
  const ms = typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : Date.now();
  return {
    id,
    orderNumber: String(data.orderNumber || id),
    customerUid: String(data.customerUid || ''),
    customerName: String(data.customerName || ''),
    customerPhone: String(data.customerPhone || ''),
    deliveryAddress: String(data.deliveryAddress || ''),
    pincode: String(data.pincode || ''),
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'COD',
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'pending',
    status: (data.status as OrderStatus) || 'placed',
    courierName: String(data.courierName || ''),
    trackingId: String(data.trackingId || ''),
    totalAmount: Number(data.totalAmount || 0),
    items: Array.isArray(data.items) ? (data.items as OrderLineItem[]) : [],
    createdAtMs: ms,
    createdAtLabel: new Date(ms).toLocaleDateString('mr-IN'),
  };
}

export const OrdersProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {user, isAdmin} = useAuth();
  const [syncingOrders, setSyncingOrders] = useState(false);

  const [localOrders, setLocalOrders] = useState<CustomerOrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
      return raw ? (JSON.parse(raw) as CustomerOrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [cloudMyOrders, setCloudMyOrders] = useState<CustomerOrderRecord[]>([]);
  const [allAdminOrders, setAllAdminOrders] = useState<CustomerOrderRecord[]>([]);

  const [profile, setProfile] = useState<CustomerProfileData>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
      return raw
        ? (JSON.parse(raw) as CustomerProfileData)
        : {name: '', phone: '', email: '', address: '', pincode: ''};
    } catch {
      return {name: '', phone: '', email: '', address: '', pincode: ''};
    }
  });

  useEffect(() => {
    if (!user?.uid || !user.emailVerified) return;
    const ref = doc(db, 'customers', user.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const next: CustomerProfileData = {
            name: String(d.name || user.displayName || ''),
            phone: String(d.phone || ''),
            email: String(d.email || user.email || ''),
            address: String(d.address || ''),
            pincode: String(d.pincode || ''),
          };
          setProfile(next);
          try {
            localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
        } else if (user.displayName || user.email) {
          setProfile((prev) => ({
            ...prev,
            name: prev.name || user.displayName || '',
            email: prev.email || user.email || '',
          }));
        }
      },
      (error) => {
        if (!error.message.includes('Missing or insufficient permissions')) {
          handleFirestoreError(error, OperationType.GET, `customers/${user.uid}`);
        }
      },
    );
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user?.uid || !user.emailVerified) {
      setCloudMyOrders([]);
      return;
    }
    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', user.uid),
      limit(50),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setSyncingOrders(snap.metadata.hasPendingWrites);
        const list = snap.docs
          .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCloudMyOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      },
    );
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!isAdmin) {
      setAllAdminOrders([]);
      return;
    }
    const q = query(collection(db, 'orders'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setSyncingOrders(snap.metadata.hasPendingWrites);
        const list = snap.docs
          .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAllAdminOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      },
    );
    return unsub;
  }, [isAdmin]);

  const saveProfile = async (data: CustomerProfileData) => {
    const clean: CustomerProfileData = {
      name: data.name.trim().slice(0, 100),
      phone: data.phone.trim().slice(0, 20),
      email: (data.email || user?.email || '').trim().slice(0, 128),
      address: data.address.trim().slice(0, 300),
      pincode: data.pincode.trim().slice(0, 12),
    };
    setProfile(clean);
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }

    if (user?.uid && user.emailVerified) {
      const ref = doc(db, 'customers', user.uid);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            ...clean,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid: user.uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `customers/${user.uid}`);
      }
    }
  };

  const placeOrder = async (input: PlaceOrderInput): Promise<CustomerOrderRecord> => {
    const orderNumber = `TC-${Math.floor(10000 + Math.random() * 90000)}`;
    const orderId = `ord-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const uid = auth.currentUser?.uid;
    const isVerifiedUser = Boolean(uid && auth.currentUser?.emailVerified);

    const record: CustomerOrderRecord = {
      id: orderId,
      orderNumber,
      customerUid: uid || 'guest',
      customerName: input.customerName.trim().slice(0, 100),
      customerPhone: input.customerPhone.trim().slice(0, 20),
      deliveryAddress: input.deliveryAddress.trim().slice(0, 300),
      pincode: input.pincode.trim().slice(0, 12),
      paymentMethod: input.paymentMethod,
      paymentStatus: 'pending',
      status: 'placed',
      courierName: '',
      trackingId: '',
      totalAmount: Math.max(1, Math.round(input.totalAmount)),
      items: input.items.slice(0, 25),
      createdAtMs: Date.now(),
      createdAtLabel: new Date().toLocaleDateString('mr-IN'),
      isLocalOnly: !isVerifiedUser,
    };

    if (isVerifiedUser && uid) {
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderNumber: record.orderNumber,
          customerUid: uid,
          customerName: record.customerName,
          customerPhone: record.customerPhone,
          deliveryAddress: record.deliveryAddress,
          pincode: record.pincode,
          paymentMethod: record.paymentMethod,
          paymentStatus: 'pending',
          status: 'placed',
          courierName: '',
          trackingId: '',
          totalAmount: record.totalAmount,
          items: record.items,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
      }
    } else {
      const updated = [record, ...localOrders].slice(0, 25);
      setLocalOrders(updated);
      try {
        localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }

    return record;
  };

  const updateOrderFulfillment = async (
    orderId: string,
    patch: {
      status: OrderStatus;
      paymentStatus?: PaymentStatus;
      courierName?: string;
      trackingId?: string;
    },
  ) => {
    if (!isAdmin || !auth.currentUser?.uid) {
      throw new Error('फक्त अधिकृत अ‍ॅडमिनच ऑर्डर स्वीकारू व पाठवू शकतात.');
    }
    try {
      const existing = allAdminOrders.find((o) => o.id === orderId);
      await updateDoc(doc(db, 'orders', orderId), {
        status: patch.status,
        paymentStatus: patch.paymentStatus ?? existing?.paymentStatus ?? 'pending',
        courierName: (patch.courierName ?? existing?.courierName ?? '').slice(0, 80),
        trackingId: (patch.trackingId ?? existing?.trackingId ?? '').slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const cancelMyOrder = async (orderId: string) => {
    const cloudMatch = cloudMyOrders.find((o) => o.id === orderId);
    if (cloudMatch && auth.currentUser?.uid) {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    } else {
      const updated = localOrders.map((o) =>
        o.id === orderId && o.status === 'placed' ? {...o, status: 'cancelled' as OrderStatus} : o,
      );
      setLocalOrders(updated);
      try {
        localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
  };

  const orders = [
    ...cloudMyOrders,
    ...localOrders.filter((lo) => !cloudMyOrders.some((co) => co.id === lo.id)),
  ].sort((a, b) => b.createdAtMs - a.createdAtMs);

  return (
    <OrdersContext.Provider
      value={{
        orders,
        allAdminOrders,
        profile,
        syncingOrders,
        saveProfile,
        placeOrder,
        updateOrderFulfillment,
        cancelMyOrder,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) {
    throw new Error('useOrders must be used within OrdersProvider');
  }
  return ctx;
}
