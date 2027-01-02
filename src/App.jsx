import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  ShoppingBag,
  Flame,
  Cloud,
  User,
  Lock,
  MapPin,
  Wifi,
  LogOut,
  CheckCircle2,
  Search,
  Truck,
  Plus,
  ChevronRight,
  UtensilsCrossed,
  Minus,
  Store,
  Package,
  Wallet,
  CreditCard,
  Receipt,
  Clock,
  Share2,
  Trash2,
  TrendingUp,
  Edit3,
  BarChart3,
  Printer,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

// --- Initial Menu Data (Exact from Banner + Cost Price & Real Photos) ---
const DEFAULT_MENU_ITEMS = [
  // Burgers
  { id: 'b1', category: 'Burgers', name: 'Regular Andy Wala Burger', price: 160, costPrice: 100, emoji: '🍔', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop', available: true },
  { id: 'b2', category: 'Burgers', name: 'Zinger Burger', price: 350, costPrice: 220, emoji: '🍔', image: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?w=400&h=300&fit=crop', available: true },
  { id: 'b3', category: 'Burgers', name: 'Double Dekker Burger', price: 580, costPrice: 360, emoji: '🍔', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop', available: true },
  { id: 'b4', category: 'Burgers', name: 'SBP Special Burger', price: 300, costPrice: 190, emoji: '🍔', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop', available: true },
  { id: 'b5', category: 'Burgers', name: 'Patty Burger', price: 220, costPrice: 140, emoji: '🍔', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop', available: true },
  // Shawarma
  { id: 's1', category: 'Shawarma', name: 'Zinger Shawarma', price: 290, costPrice: 180, emoji: '🌯', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&h=300&fit=crop', available: true },
  { id: 's2', category: 'Shawarma', name: 'Chicken Shawarma (Small)', price: 160, costPrice: 100, emoji: '🌯', image: 'https://images.unsplash.com/photo-1644364935906-792b2245a2c0?w=400&h=300&fit=crop', available: true },
  { id: 's3', category: 'Shawarma', name: 'Chicken Shawarma (Large)', price: 200, costPrice: 125, emoji: '🌯', image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=400&h=300&fit=crop', available: true },
  { id: 's4', category: 'Shawarma', name: 'Open Shawarma (3 Shawarma Bread)', price: 450, costPrice: 280, emoji: '🥙', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop', available: true },
  // Pratha Rolls
  { id: 'p1', category: 'Pratha Rolls', name: 'Zinger Pratha Roll', price: 300, costPrice: 190, emoji: '🌮', image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop', available: true },
  { id: 'p2', category: 'Pratha Rolls', name: 'Chicken Pratha Roll', price: 270, costPrice: 170, emoji: '🌮', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop', available: true },
  // Fries
  { id: 'f1', category: 'Fries', name: 'Fries', price: 100, costPrice: 55, emoji: '🍟', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop', available: true },
  { id: 'f2', category: 'Fries', name: 'Masala Fries', price: 200, costPrice: 110, emoji: '🍟', image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=400&h=300&fit=crop', available: true },
  { id: 'f3', category: 'Fries', name: 'Loaded Fries (Half)', price: 350, costPrice: 210, emoji: '🍟', image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&h=300&fit=crop', available: true },
  { id: 'f4', category: 'Fries', name: 'Loaded Fries (Full)', price: 680, costPrice: 420, emoji: '🍟', image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&h=300&fit=crop', available: true },
  { id: 'f5', category: 'Fries', name: 'Zinger Loaded Fries (Half)', price: 400, costPrice: 250, emoji: '🍟', image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400&h=300&fit=crop', available: true },
  { id: 'f6', category: 'Fries', name: 'Zinger Loaded Fries (Full)', price: 780, costPrice: 480, emoji: '🍟', image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400&h=300&fit=crop', available: true },
  // Wings
  { id: 'w1', category: 'Wings', name: 'Crispy Wings (5 Piece)', price: 290, costPrice: 180, emoji: '🍗', image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=300&fit=crop', available: true },
  { id: 'w2', category: 'Wings', name: 'Crispy Wings (10 Piece)', price: 570, costPrice: 350, emoji: '🍗', image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=300&fit=crop', available: true },
  { id: 'w3', category: 'Wings', name: 'Chessy Wings (5 Piece)', price: 390, costPrice: 240, emoji: '🍗', image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&h=300&fit=crop', available: true },
  { id: 'w4', category: 'Wings', name: 'Chessy Wings (10 Piece)', price: 770, costPrice: 470, emoji: '🍗', image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&h=300&fit=crop', available: true },
  // Cold Drinks (Coca Cola, Pepsi, Sprite, 7Up, etc.)
  { id: 'cd1', category: 'Cold Drinks', name: 'Cold Drink Regular (Coca Cola/Pepsi/Sprite/7Up)', price: 70, costPrice: 50, emoji: '🥤', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=300&fit=crop', available: true },
  { id: 'cd2', category: 'Cold Drinks', name: 'Cold Drink 1 Liter (Coca Cola/Pepsi/Sprite/7Up)', price: 140, costPrice: 110, emoji: '🥤', image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop', available: true },
  { id: 'cd3', category: 'Cold Drinks', name: 'Cold Drink 2.25 Liter (Coca Cola/Pepsi/Sprite/7Up)', price: 240, costPrice: 195, emoji: '🥤', image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&h=300&fit=crop', available: true },
];

const CATEGORY_EMOJI = {
  Burgers: '🍔',
  Shawarma: '🌯',
  'Pratha Rolls': '🌮',
  Fries: '🍟',
  Wings: '🍗',
  'Cold Drinks': '🥤',
};

const CATEGORY_IMAGES = {
  Burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
  Shawarma: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&h=300&fit=crop',
  'Pratha Rolls': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop',
  Fries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop',
  Wings: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=300&fit=crop',
  'Cold Drinks': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=300&fit=crop',
};

let firebaseConfig = {};
try {
  firebaseConfig = JSON.parse(
    typeof __firebase_config !== 'undefined' && __firebase_config ? __firebase_config : '{}'
  );
} catch {
  firebaseConfig = {};
}

const isFirebaseConfigured = Boolean(firebaseConfig && firebaseConfig.apiKey);
const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
const auth = isFirebaseConfigured ? getAuth(app) : null;
const db = isFirebaseConfigured ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'sufyan-burger-point';

// LocalStorage fallback keys (used when Firebase config is not present)
const LS_ORDERS_KEY = `sbp_orders_${appId}`;
const LS_MENU_KEY = `sbp_menu_${appId}`;
const LS_OWNER_PIN_KEY = `sbp_owner_pin_${appId}`;
const LS_EMP_PIN_KEY = `sbp_emp_pin_${appId}`;
const LS_EMP2_PIN_KEY = `sbp_emp2_pin_${appId}`;
const LS_EMP2_NAME_KEY = `sbp_emp2_name_${appId}`;
const SHOP_INFO = {
  name: 'Sufyan Burger Point',
  subHeader: 'Sufyan Kiryana Store to',
  tagline: 'The Taste You Will Never Forget',
  address: 'Daska Road, Kot Muhammad Hussain',
  phone: '0311-6255207',
  phoneRaw: '923116255207',
  contactPerson: 'Sufyan Tariq',
  wallet: '0341-4797130',
  deliveryBadge: 'Free Home Delivery',
};

const CATEGORIES = ['All', 'Burgers', 'Shawarma', 'Pratha Rolls', 'Fries', 'Wings', 'Cold Drinks'];

// Helper to format PKR time
function formatPKT(isoString) {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-PK', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return isoString;
  }
}

// Helper for date filtering in PKT
function getPKTDateKey(isoString) {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export default function App() {
  // --- Auth & Role State ---
  const [fbUser, setFbUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState(null); // null | 'employee' | 'employee2' | 'owner'
  const [pinInput, setPinInput] = useState('');
  const [selectedLoginRole, setSelectedLoginRole] = useState('employee');
  const [loginError, setLoginError] = useState('');
  const [ownerPin, setOwnerPin] = useState(() => localStorage.getItem(LS_OWNER_PIN_KEY) || '7860');
  const [empPin, setEmpPin] = useState(() => localStorage.getItem(LS_EMP_PIN_KEY) || '1234');
  const [emp2Pin, setEmp2Pin] = useState(() => localStorage.getItem(LS_EMP2_PIN_KEY) || '5678');
  const [emp2Name, setEmp2Name] = useState(() => localStorage.getItem(LS_EMP2_NAME_KEY) || 'Employee 2');
  const [newOwnerPinInput, setNewOwnerPinInput] = useState('');
  const [newEmpPinInput, setNewEmpPinInput] = useState('');
  const [newEmp2PinInput, setNewEmp2PinInput] = useState('');
  const [newEmp2NameInput, setNewEmp2NameInput] = useState('');
  const [cloudSynced, setCloudSynced] = useState(false);

  // --- UI / Navigation State ---
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'cart' | 'orders' | 'reports'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // --- Cart / Order Building State ---
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('Dine-in'); // 'Dine-in' | 'Takeaway' | 'Free Home Delivery'
  const [paymentMethod, setPaymentMethod] = useState('Cash'); // 'Cash' | 'JazzCash' | 'Easypaisa'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // --- Orders, Reports, Modal & Toast State ---
  const [menuItems, setMenuItems] = useState(DEFAULT_MENU_ITEMS);
  const [orders, setOrders] = useState([]);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [pendingOrders, setPendingOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`sbp_pending_${appId}`) || '[]');
    } catch {
      return [];
    }
  });
  const [receiptMode, setReceiptMode] = useState('customer'); // 'customer' | 'kot'
  const [reportFilter, setReportFilter] = useState('today'); // 'today' | 'week' | 'month' | 'all'
  const [orderSearch, setOrderSearch] = useState('');
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({ name: '', category: 'Burgers', price: '', costPrice: '', stock: '50', emoji: '🍔', image: '' });
  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  // --- 1. Firebase Auth Initialization (with Local Fallback) ---
  useEffect(() => {
    if (!isFirebaseConfigured) {
      try {
        const savedOrders = JSON.parse(localStorage.getItem(LS_ORDERS_KEY) || '[]');
        const savedMenu = JSON.parse(localStorage.getItem(LS_MENU_KEY) || 'null');
        setOrders(Array.isArray(savedOrders) ? savedOrders : []);
        if (Array.isArray(savedMenu) && savedMenu.length > 0) {
          setMenuItems(savedMenu);
        }
      } catch (e) {
        console.error('LocalStorage load error:', e);
      }
      setFbUser({ uid: 'local-demo-user' });
      setCloudSynced(true);
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Firebase Auth error:', err);
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
    });
    return () => unsubscribe();
  }, []);

  // --- 2. Real-time Firestore Listeners ---
  useEffect(() => {
    if (!fbUser || !isFirebaseConfigured) return;

    const ordersRef = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
    const menuRef = collection(db, 'artifacts', appId, 'public', 'data', 'menu_items');

    const unsubOrders = onSnapshot(
      ordersRef,
      (snapshot) => {
        const fetched = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        fetched.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setOrders(fetched);
        setCloudSynced(true);
      },
      (err) => {
        console.error('Orders sync error:', err);
        setCloudSynced(false);
      }
    );

    const unsubMenu = onSnapshot(
      menuRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const fetchedMenu = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          fetchedMenu.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
          setMenuItems(fetchedMenu);
        } else {
          DEFAULT_MENU_ITEMS.forEach(async (item) => {
            try {
              await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', item.id), item);
            } catch (e) {
              console.error('Menu seed error:', e);
            }
          });
        }
      },
      (err) => {
        console.error('Menu sync error:', err);
      }
    );

    return () => {
      unsubOrders();
      unsubMenu();
    };
  }, [fbUser]);

  // --- 3. Online/Offline Detection & Auto-Sync Queue ---
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      notify('Internet wapas aa gaya! Pending orders sync ho rahe hain...');
    };
    const handleOffline = () => {
      setIsOnline(false);
      notify('Offline Mode ON: Orders phone mein save honge.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isOnline || !isFirebaseConfigured || !fbUser || pendingOrders.length === 0) return;
    const syncPending = async () => {
      const remaining = [];
      for (const ord of pendingOrders) {
        try {
          const { id: _tempId, offlinePending: _op, ...cleanOrder } = ord;
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'orders'), cleanOrder);
        } catch (err) {
          remaining.push(ord);
        }
      }
      setPendingOrders(remaining);
      localStorage.setItem(`sbp_pending_${appId}`, JSON.stringify(remaining));
      if (remaining.length === 0) {
        notify('Tamam offline orders Cloud par sync ho gaye!');
      }
    };
    syncPending();
  }, [isOnline, fbUser, pendingOrders]);

  // --- Login Handler ---
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    const entered = pinInput.trim();
    if (!entered) {
      setLoginError('Please enter your PIN.');
      return;
    }
    if (selectedLoginRole === 'owner') {
      if (entered === ownerPin) {
        setRole('owner');
        setActiveTab('reports');
        setPinInput('');
        notify('Welcome Owner Javaid Usman! Live Oman Dashboard Ready.');
      } else {
        setLoginError('Incorrect Owner PIN.');
      }
    } else if (selectedLoginRole === 'employee2') {
      if (entered === emp2Pin) {
        setRole('employee2');
        setActiveTab('pos');
        setPinInput('');
        notify(`Welcome ${emp2Name}! POS System Ready.`);
      } else {
        setLoginError(`Incorrect ${emp2Name} PIN.`);
      }
    } else {
      if (entered === empPin) {
        setRole('employee');
        setActiveTab('pos');
        setPinInput('');
        notify('Welcome Sufyan! POS System Ready.');
      } else {
        setLoginError('Incorrect Employee PIN.');
      }
    }
  };

  // --- Save Custom PINs (Owner Only) ---
  const handleSavePins = (e) => {
    e.preventDefault();
    if (role !== 'owner') return;
    let updatedAny = false;
    if (newOwnerPinInput.trim().length >= 4) {
      const p = newOwnerPinInput.trim();
      setOwnerPin(p);
      localStorage.setItem(LS_OWNER_PIN_KEY, p);
      setNewOwnerPinInput('');
      updatedAny = true;
    }
    if (newEmpPinInput.trim().length >= 4) {
      const p = newEmpPinInput.trim();
      setEmpPin(p);
      localStorage.setItem(LS_EMP_PIN_KEY, p);
      setNewEmpPinInput('');
      updatedAny = true;
    }
    if (newEmp2PinInput.trim().length >= 4) {
      const p = newEmp2PinInput.trim();
      setEmp2Pin(p);
      localStorage.setItem(LS_EMP2_PIN_KEY, p);
      setNewEmp2PinInput('');
      updatedAny = true;
    }
    if (newEmp2NameInput.trim().length >= 2) {
      const n = newEmp2NameInput.trim();
      setEmp2Name(n);
      localStorage.setItem(LS_EMP2_NAME_KEY, n);
      setNewEmp2NameInput('');
      updatedAny = true;
    }
    if (updatedAny) {
      notify('Security PINs & names updated successfully!');
    } else {
      notify('Enter at least 4 digits to update a PIN.');
    }
  };

  // --- Cart Logic ---
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    notify(`Added ${item.name}`);
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  // --- Place Order ---
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (!fbUser) {
      notify('Connecting to cloud... please wait a second.');
      return;
    }

    setIsPlacingOrder(true);
    try {
      const nowIso = new Date().toISOString();
      const orderNumber = `SBP-${String(Date.now()).slice(-5)}`;
      const itemsWithCost = cart.map((c) => ({
        id: c.id,
        name: c.name,
        price: Number(c.price),
        costPrice: Number(c.costPrice || Math.round(Number(c.price) * 0.65)),
        qty: Number(c.qty),
        category: c.category,
      }));
      const totalCost = itemsWithCost.reduce((s, i) => s + i.costPrice * i.qty, 0);
      const totalProfit = cartTotal - totalCost;
      const newOrder = {
        orderNumber,
        items: itemsWithCost,
        total: cartTotal,
        totalCost,
        totalProfit,
        paymentMethod,
        orderType,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        createdBy:
          role === 'owner'
            ? 'Javaid Usman (Owner)'
            : role === 'employee2'
            ? `${emp2Name} (Employee 2)`
            : 'Sufyan Tariq (Employee 1)',
        createdAt: nowIso,
        dateKey: getPKTDateKey(nowIso),
      };

      if (isFirebaseConfigured && isOnline) {
        const docRef = await addDoc(
          collection(db, 'artifacts', appId, 'public', 'data', 'orders'),
          newOrder
        );
        setReceiptMode('customer');
        setReceiptOrder({ id: docRef.id, ...newOrder });
      } else if (isFirebaseConfigured && !isOnline) {
        // Offline queue: save locally and sync automatically when internet returns
        const offlineOrder = { id: `offline-${Date.now()}`, offlinePending: true, ...newOrder };
        const updatedPending = [offlineOrder, ...pendingOrders];
        setPendingOrders(updatedPending);
        localStorage.setItem(`sbp_pending_${appId}`, JSON.stringify(updatedPending));
        setOrders((prev) => [offlineOrder, ...prev]);
        setReceiptMode('customer');
        setReceiptOrder(offlineOrder);
      } else {
        const localOrder = { id: `local-${Date.now()}`, ...newOrder };
        const updated = [localOrder, ...orders];
        setOrders(updated);
        localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(updated));
        setReceiptMode('customer');
        setReceiptOrder(localOrder);
      }

      // --- Auto Deduct Stock Inventory ---
      const updatedMenu = menuItems.map((m) => {
        const sold = cart.find((c) => c.id === m.id);
        if (!sold) return m;
        const currentStock = typeof m.stock === 'number' ? m.stock : 50;
        const newStock = Math.max(0, currentStock - sold.qty);
        return { ...m, stock: newStock };
      });
      setMenuItems(updatedMenu);
      localStorage.setItem(LS_MENU_KEY, JSON.stringify(updatedMenu));
      if (isFirebaseConfigured && isOnline) {
        cart.forEach(async (sold) => {
          const item = updatedMenu.find((m) => m.id === sold.id);
          if (item) {
            try {
              await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', item.id), item);
            } catch (e) {
              console.error('Stock update error:', e);
            }
          }
        });
      }

      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
      notify(
        !isOnline
          ? `Order ${orderNumber} saved OFFLINE! Net aate hi sync hoga.`
          : isFirebaseConfigured
          ? `Order ${orderNumber} saved & stock updated!`
          : `Order ${orderNumber} saved locally!`
      );
    } catch (err) {
      console.error('Place order failed:', err);
      notify('Failed to save order. Check connection.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // --- Delete Order (Owner Only) ---
  const handleConfirmDeleteOrder = async () => {
    if (!deleteConfirmOrder || role !== 'owner') return;
    try {
      if (isFirebaseConfigured) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'orders', deleteConfirmOrder.id)
        );
      } else {
        const updated = orders.filter((o) => o.id !== deleteConfirmOrder.id);
        setOrders(updated);
        localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(updated));
      }
      notify(`Order ${deleteConfirmOrder.orderNumber} deleted.`);
      setDeleteConfirmOrder(null);
    } catch (err) {
      console.error('Delete error:', err);
      notify('Could not delete order.');
    }
  };

  // --- Save Menu Item (Owner Only) ---
  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    if (role !== 'owner') return;
    const priceNum = Number(itemForm.price);
    const costNum = Number(itemForm.costPrice || 0);
    if (!itemForm.name.trim() || isNaN(priceNum) || priceNum <= 0) {
      notify('Please enter a valid item name and price.');
      return;
    }

    try {
      const id = editingItem ? editingItem.id : `m-${Date.now()}`;
      const stockNum = Number(itemForm.stock);
      const payload = {
        id,
        name: itemForm.name.trim(),
        category: itemForm.category,
        price: priceNum,
        costPrice: isNaN(costNum) ? 0 : costNum,
        stock: isNaN(stockNum) ? 50 : Math.max(0, stockNum),
        emoji: itemForm.emoji || CATEGORY_EMOJI[itemForm.category] || '🍽️',
        image: (itemForm.image || '').trim() || CATEGORY_IMAGES[itemForm.category] || '',
        available: true,
      };
      if (isFirebaseConfigured) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', id), payload);
      } else {
        const exists = menuItems.some((m) => m.id === id);
        const updated = exists
          ? menuItems.map((m) => (m.id === id ? payload : m))
          : [...menuItems, payload];
        setMenuItems(updated);
        localStorage.setItem(LS_MENU_KEY, JSON.stringify(updated));
      }
      notify(editingItem ? 'Menu item updated!' : 'New item added to menu!');
      setShowMenuModal(false);
      setEditingItem(null);
      setItemForm({ name: '', category: 'Burgers', price: '', costPrice: '', stock: '50', emoji: '🍔', image: '' });
    } catch (err) {
      console.error('Menu save error:', err);
      notify('Error saving menu item.');
    }
  };

  // --- Filtered Menu ---
  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  // --- Owner Analytics Calculation ---
  const analytics = useMemo(() => {
    const todayKey = getPKTDateKey(new Date().toISOString());
    const nowMs = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const monthMs = 30 * 24 * 60 * 60 * 1000;

    const filterFn = (o) => {
      if (reportFilter === 'today') return o.dateKey === todayKey;
      const oMs = new Date(o.createdAt).getTime();
      if (reportFilter === 'week') return nowMs - oMs <= weekMs;
      if (reportFilter === 'month') return nowMs - oMs <= monthMs;
      return true;
    };

    const filteredOrders = orders.filter(filterFn);
    const totalSales = filteredOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    let totalCost = 0;
    const paymentBreakdown = { Cash: 0, JazzCash: 0, Easypaisa: 0 };
    const orderTypeBreakdown = { 'Dine-in': 0, Takeaway: 0, 'Free Home Delivery': 0 };
    const categoryMap = {};
    const itemMap = {};

    filteredOrders.forEach((o) => {
      const pm = o.paymentMethod || 'Cash';
      paymentBreakdown[pm] = (paymentBreakdown[pm] || 0) + (Number(o.total) || 0);
      const ot = o.orderType || 'Dine-in';
      orderTypeBreakdown[ot] = (orderTypeBreakdown[ot] || 0) + (Number(o.total) || 0);

      (o.items || []).forEach((it) => {
        const qty = Number(it.qty) || 0;
        const price = Number(it.price) || 0;
        const cost = Number(it.costPrice) || Math.round(price * 0.65);
        const rev = price * qty;
        const cst = cost * qty;
        totalCost += cst;

        if (!itemMap[it.name]) {
          itemMap[it.name] = { name: it.name, qty: 0, revenue: 0, profit: 0 };
        }
        itemMap[it.name].qty += qty;
        itemMap[it.name].revenue += rev;
        itemMap[it.name].profit += rev - cst;

        const cat = it.category || 'Other';
        if (!categoryMap[cat]) {
          categoryMap[cat] = { category: cat, qty: 0, revenue: 0, cost: 0, profit: 0 };
        }
        categoryMap[cat].qty += qty;
        categoryMap[cat].revenue += rev;
        categoryMap[cat].cost += cst;
        categoryMap[cat].profit += rev - cst;
      });
    });

    const totalProfit = totalSales - totalCost;
    const profitMargin = totalSales > 0 ? Math.round((totalProfit / totalSales) * 100) : 0;
    const avgOrderValue = filteredOrders.length > 0 ? Math.round(totalSales / filteredOrders.length) : 0;

    const topItems = Object.values(itemMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);

    const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue);

    const todaySales = orders
      .filter((o) => o.dateKey === todayKey)
      .reduce((s, o) => s + (Number(o.total) || 0), 0);

    return {
      filteredOrders,
      totalSales,
      totalCost,
      totalProfit,
      profitMargin,
      avgOrderValue,
      todaySales,
      orderCount: filteredOrders.length,
      paymentBreakdown,
      orderTypeBreakdown,
      categoryBreakdown,
      topItems,
    };
  }, [orders, reportFilter]);

  // --- Export CSV Report (Owner Only) ---
  const exportCSVReport = () => {
    const headers = ['Order #', 'Date (PKT)', 'Type', 'Payment', 'Customer', 'Phone', 'Sales (PKR)', 'Cost (PKR)', 'Profit (PKR)'];
    const rows = analytics.filteredOrders.map((o) => {
      const cst = Number(o.totalCost) || (o.items || []).reduce((s, i) => s + (Number(i.costPrice) || Math.round(i.price * 0.65)) * i.qty, 0);
      const prf = (Number(o.total) || 0) - cst;
      return [
        o.orderNumber,
        `"${formatPKT(o.createdAt)}"`,
        `"${o.orderType}"`,
        o.paymentMethod,
        `"${o.customerName || ''}"`,
        `"${o.customerPhone || ''}"`,
        o.total,
        cst,
        prf,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SBP_Report_${reportFilter}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('CSV Report downloaded!');
  };

  // --- Filtered Orders List ---
  const displayedOrders = useMemo(() => {
    const q = orderSearch.toLowerCase().trim();
    const list = role === 'owner' ? analytics.filteredOrders : orders.slice(0, 30);
    if (!q) return list;
    return list.filter(
      (o) =>
        (o.orderNumber || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        (o.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [orders, analytics.filteredOrders, orderSearch, role]);

  // --- WhatsApp Share Helper ---
  const shareOnWhatsApp = (order) => {
    const lines = [
      `*${SHOP_INFO.name.toUpperCase()}*`,
      `_${SHOP_INFO.tagline}_`,
      `${SHOP_INFO.address}`,
      `Phone: ${SHOP_INFO.phone}`,
      `JazzCash/Easypaisa: ${SHOP_INFO.wallet}`,
      `--------------------------------`,
      `*Order #:* ${order.orderNumber}`,
      `*Date:* ${formatPKT(order.createdAt)}`,
      `*Type:* ${order.orderType}`,
      `*Payment:* ${order.paymentMethod}`,
      order.customerName ? `*Customer:* ${order.customerName}` : null,
      order.customerPhone ? `*Contact:* ${order.customerPhone}` : null,
      order.deliveryAddress ? `*Address:* ${order.deliveryAddress}` : null,
      `--------------------------------`,
      `*ITEMS:*`,
      ...(order.items || []).map(
        (i) => `${i.qty}x ${i.name} - Rs. ${i.price * i.qty}`
      ),
      `--------------------------------`,
      `*TOTAL: Rs. ${order.total}*`,
      ``,
      `Thank you for your order! Free Home Delivery.`,
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/?text=${encodeURIComponent(lines)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // --- Login Screen ---
  if (!role) {
    return (
      <div className="min-h-screen bg-stone-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-2xl">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-red-600 flex items-center justify-center shadow-lg mb-3">
              <Flame className="w-9 h-9 text-white" />
            </div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
              {SHOP_INFO.subHeader}
            </p>
            <h1 className="text-2xl font-extrabold text-white mt-0.5">
              {SHOP_INFO.name}
            </h1>
            <p className="text-xs text-stone-400 italic mt-1">
              {SHOP_INFO.tagline}
            </p>
            <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-stone-800 border border-stone-700 text-[11px] text-emerald-400 font-medium">
              <Cloud className="w-3.5 h-3.5" />
              {cloudSynced ? 'Live Cloud Synced' : 'Connecting...'}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-5">
            <button
              type="button"
              onClick={() => {
                setSelectedLoginRole('employee');
                setPinInput('');
                setLoginError('');
              }}
              className={`p-3 rounded-2xl border text-left transition-all ${
                selectedLoginRole === 'employee'
                  ? 'bg-amber-500/15 border-amber-400 text-white shadow-md'
                  : 'bg-stone-800/60 border-stone-700 text-stone-400'
              }`}
            >
              <User className="w-5 h-5 text-amber-400 mb-1" />
              <div className="font-bold text-xs truncate">Sufyan</div>
              <div className="text-[10px] opacity-75">Emp 1</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedLoginRole('employee2');
                setPinInput('');
                setLoginError('');
              }}
              className={`p-3 rounded-2xl border text-left transition-all ${
                selectedLoginRole === 'employee2'
                  ? 'bg-sky-500/15 border-sky-400 text-white shadow-md'
                  : 'bg-stone-800/60 border-stone-700 text-stone-400'
              }`}
            >
              <User className="w-5 h-5 text-sky-400 mb-1" />
              <div className="font-bold text-xs truncate">{emp2Name}</div>
              <div className="text-[10px] opacity-75">Emp 2</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedLoginRole('owner');
                setPinInput('');
                setLoginError('');
              }}
              className={`p-3 rounded-2xl border text-left transition-all ${
                selectedLoginRole === 'owner'
                  ? 'bg-red-500/15 border-red-400 text-white shadow-md'
                  : 'bg-stone-800/60 border-stone-700 text-stone-400'
              }`}
            >
              <Lock className="w-5 h-5 text-red-400 mb-1" />
              <div className="font-bold text-xs truncate">Javaid Usman</div>
              <div className="text-[10px] opacity-75">Owner</div>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1.5">
                {selectedLoginRole === 'owner'
                  ? 'Enter Owner PIN'
                  : selectedLoginRole === 'employee2'
                  ? `Enter ${emp2Name} PIN`
                  : 'Enter Sufyan (Employee 1) PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-white text-center text-xl tracking-[0.4em] focus:outline-none focus:border-amber-400"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 text-center font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={!authReady}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-bold text-base shadow-lg active:scale-[0.98] transition-all"
            >
              {selectedLoginRole === 'owner'
                ? 'Open Owner Cloud Dashboard'
                : 'Open POS Order Screen'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-800 text-center text-xs text-stone-400 space-y-1">
            <p className="flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" /> {SHOP_INFO.address}
            </p>
            <p>
              Ph: {SHOP_INFO.phone} • JazzCash/Easypaisa: {SHOP_INFO.wallet}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 pb-24">
      {/* --- Top Sticky Header --- */}
      <header className="sticky top-0 z-30 bg-stone-950 text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-red-600 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-base leading-tight truncate text-amber-400">
                {SHOP_INFO.name}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-stone-300">
                <span className={`inline-flex items-center gap-1 font-medium ${isOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                  <Wifi className="w-3 h-3" />
                  {!isOnline
                    ? `Offline Mode${pendingOrders.length > 0 ? ` (${pendingOrders.length} pending)` : ''}`
                    : cloudSynced
                    ? 'Live Cloud Synced'
                    : 'Syncing...'}
                </span>
                <span>•</span>
                <span className="truncate">
                  {role === 'owner'
                    ? 'Owner (Oman)'
                    : role === 'employee2'
                    ? `${emp2Name} (PK)`
                    : 'Sufyan (PK)'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setRole(null);
              setPinInput('');
            }}
            className="flex items-center gap-1.5 text-xs bg-stone-800 hover:bg-stone-700 px-3 py-2 rounded-xl border border-stone-700 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Switch</span>
          </button>
        </div>
      </header>

      {/* --- Toast Notification --- */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-amber-300 border border-amber-500/40 px-4 py-2 rounded-full text-xs font-semibold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}

      {/* --- Main Content Area --- */}
      <main className="max-w-5xl mx-auto px-3 sm:px-4 pt-4">
        {/* ==================== POS MENU TAB ==================== */}
        {activeTab === 'pos' && (
          <div className="space-y-4">
            {/* Search & Quick Delivery Badge */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search burger, shawarma, fries, wings..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm"
                />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-sm self-start sm:self-auto">
                <Truck className="w-4 h-4" />
                <span>{SHOP_INFO.deliveryBadge}</span>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-stone-900 text-amber-400 shadow-md'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-amber-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredMenu.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => addToCart(item)}
                    className={`relative bg-white rounded-2xl border p-3 text-left shadow-sm active:scale-[0.97] transition-all flex flex-col justify-between ${
                      inCart
                        ? 'border-amber-500 ring-2 ring-amber-400/30 bg-amber-50/40'
                        : 'border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-3xl leading-none">
                        {item.emoji || CATEGORY_EMOJI[item.category] || '🍽️'}
                      </span>
                      <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                        {item.category}
                      </span>
                    </div>

                    <div className="flex flex-col flex-1 justify-between">
                      <h3 className="font-bold text-sm text-stone-900 leading-snug line-clamp-2">
                        {item.name}
                      </h3>

                      <div className="mt-2 flex items-center justify-between">
                        <div>
                          <span className="text-base font-extrabold text-red-600 block">
                            Rs. {item.price}
                          </span>
                          <span className={`text-[10px] font-bold ${(typeof item.stock === 'number' ? item.stock : 50) <= 5 ? 'text-red-500' : 'text-stone-400'}`}>
                            Stock: {typeof item.stock === 'number' ? item.stock : 50}
                          </span>
                        </div>
                        <span className="w-7 h-7 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center shrink-0">
                          <Plus className="w-4 h-4" />
                        </span>
                      </div>
                    </div>

                    {inCart && (
                      <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center shadow-md ring-2 ring-white">
                        {inCart.qty}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Floating Cart Bar on Mobile when items exist */}
            {cartCount > 0 && (
              <div className="fixed bottom-20 left-3 right-3 z-20 max-w-5xl mx-auto">
                <button
                  onClick={() => setActiveTab('cart')}
                  className="w-full bg-stone-900 text-white p-3.5 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="bg-amber-400 text-stone-950 font-extrabold w-8 h-8 rounded-xl flex items-center justify-center text-sm">
                      {cartCount}
                    </span>
                    <div className="text-left">
                      <div className="text-xs text-stone-300">Current Order</div>
                      <div className="font-extrabold text-base text-amber-400">
                        Rs. {cartTotal}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-bold">
                    View Bill <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== CART / BILL TAB ==================== */}
        {activeTab === 'cart' && (
          <div className="max-w-xl mx-auto space-y-4">
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-extrabold text-lg flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-500" />
                  Current Bill
                </h2>
                {cart.length > 0 && (
                  <button
                    onClick={() => setCart([])}
                    className="text-xs text-red-600 font-semibold hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-10 text-stone-400">
                  <UtensilsCrossed className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="font-semibold text-sm">Your cart is empty</p>
                  <button
                    onClick={() => setActiveTab('pos')}
                    className="mt-3 px-4 py-2 bg-stone-900 text-amber-400 rounded-xl text-xs font-bold"
                  >
                    Go to Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 last:border-0"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-stone-900 truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-stone-500">
                          Rs. {item.price} × {item.qty} ={' '}
                          <span className="font-bold text-red-600">
                            Rs. {item.price * item.qty}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 bg-stone-100 rounded-xl p-1">
                        <button
                          onClick={() => updateCartQty(item.id, -1)}
                          className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-stone-700"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-5 text-center font-bold text-sm">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateCartQty(item.id, 1)}
                          className="w-8 h-8 rounded-lg bg-stone-900 text-amber-400 flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-sm space-y-4">
                {/* Order Type */}
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase mb-2">
                    Order Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'Dine-in', icon: Store, label: 'Dine-in' },
                      { id: 'Takeaway', icon: Package, label: 'Takeaway' },
                      { id: 'Free Home Delivery', icon: Truck, label: 'Delivery' },
                    ].map(({ id, icon: Icon, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setOrderType(id)}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                          orderType === id
                            ? 'bg-stone-900 text-amber-400 border-stone-900 font-bold'
                            : 'bg-stone-50 text-stone-600 border-stone-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'Cash', icon: Wallet },
                      { id: 'JazzCash', icon: CreditCard },
                      { id: 'Easypaisa', icon: CreditCard },
                    ].map(({ id, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                          paymentMethod === id
                            ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                            : 'bg-stone-50 text-stone-600 border-stone-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{id}</span>
                      </button>
                    ))}
                  </div>
                  {(paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') && (
                    <p className="text-[11px] text-emerald-700 bg-emerald-50 p-2 rounded-lg mt-2 font-medium">
                      Send to {paymentMethod}: <strong>{SHOP_INFO.wallet}</strong>
                    </p>
                  )}
                </div>

                {/* Optional Customer Info */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-stone-500 uppercase">
                    Customer Details {orderType === 'Free Home Delivery' ? '(Recommended)' : '(Optional)'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Customer Name"
                      className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone (e.g. 03xx-xxxxxxx)"
                      className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  {orderType === 'Free Home Delivery' && (
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Delivery Address / Street"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  )}
                </div>

                {/* Total & Complete Button */}
                <div className="pt-3 border-t border-stone-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-stone-600">Total Bill</span>
                    <span className="text-2xl font-extrabold text-red-600">
                      Rs. {cartTotal}
                    </span>
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isPlacingOrder}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 text-white font-extrabold text-base shadow-lg active:scale-[0.98] transition-all"
                  >
                    {isPlacingOrder ? 'Saving to Cloud...' : 'Complete Order & Print Receipt'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== ORDERS HISTORY TAB ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-extrabold text-lg">
                {role === 'owner' ? 'All Cloud Orders' : 'Recent Orders'}
              </h2>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, phone..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            {displayedOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center text-stone-400 border border-stone-200">
                <Receipt className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm font-semibold">No orders found yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-stone-900">
                            {o.orderNumber}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {o.orderType}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {o.paymentMethod}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" /> {formatPKT(o.createdAt)} (PKT)
                        </div>
                        {(o.customerName || o.customerPhone) && (
                          <div className="text-xs text-stone-600 mt-1">
                            {o.customerName} {o.customerPhone ? `• ${o.customerPhone}` : ''}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-extrabold text-red-600">
                          Rs. {o.total}
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {(o.items || []).reduce((s, i) => s + i.qty, 0)} items
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-stone-600 bg-stone-50 p-2 rounded-xl">
                      {(o.items || [])
                        .map((i) => `${i.qty}x ${i.name}`)
                        .join(', ')}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setReceiptOrder(o)}
                        className="flex-1 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Receipt className="w-3.5 h-3.5 text-amber-400" /> Receipt
                      </button>
                      <button
                        onClick={() => shareOnWhatsApp(o)}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Share2 className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                      {role === 'owner' && (
                        <button
                          onClick={() => setDeleteConfirmOrder(o)}
                          className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200"
                          title="Delete Order (Owner Only)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== OWNER REPORTS TAB ==================== */}
        {activeTab === 'reports' && role === 'owner' && (
          <div className="space-y-4">
            {/* Filter Pills & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5 bg-white p-1 rounded-2xl border border-stone-200 shadow-sm">
                {[
                  { id: 'today', label: 'Today' },
                  { id: 'week', label: '7 Days' },
                  { id: 'month', label: '30 Days' },
                  { id: 'all', label: 'All Time' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setReportFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      reportFilter === f.id
                        ? 'bg-stone-900 text-amber-400'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportCSVReport}
                  className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  Export CSV
                </button>
                <button
                  onClick={() => {
                    setEditingItem(null);
                    setItemForm({ name: '', category: 'Burgers', price: '', costPrice: '', stock: '50', emoji: '🍔', image: '' });
                    setShowMenuModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 text-stone-950 font-extrabold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>
            </div>

            {/* KPI Cards (Revenue, Cost, Net Profit, Margin) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-stone-900 text-white p-4 rounded-2xl shadow-md">
                <div className="text-xs text-stone-400 mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Total Sales
                </div>
                <div className="text-2xl font-extrabold text-amber-400">
                  Rs. {analytics.totalSales.toLocaleString()}
                </div>
                <div className="text-[10px] text-stone-400 mt-1">
                  {analytics.orderCount} orders • Avg Rs. {analytics.avgOrderValue}
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <div className="text-xs text-stone-500 mb-1">Total Cost (Laagat)</div>
                <div className="text-2xl font-extrabold text-stone-800">
                  Rs. {analytics.totalCost.toLocaleString()}
                </div>
              </div>
              <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-md">
                <div className="text-xs text-emerald-100 mb-1">Net Profit (Munafa)</div>
                <div className="text-2xl font-extrabold">
                  Rs. {analytics.totalProfit.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-100 mt-1">
                  Profit Margin: {analytics.profitMargin}%
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                <div className="text-xs text-stone-500 mb-1">JazzCash + Easypaisa</div>
                <div className="text-xl font-extrabold text-red-600">
                  Rs. {(
                    analytics.paymentBreakdown.JazzCash +
                    analytics.paymentBreakdown.Easypaisa
                  ).toLocaleString()}
                </div>
                <div className="text-[10px] text-stone-500 mt-1">
                  Cash: Rs. {analytics.paymentBreakdown.Cash.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Order Type Breakdown */}
            <div className="grid grid-cols-3 gap-3">
              {['Dine-in', 'Takeaway', 'Free Home Delivery'].map((type) => (
                <div key={type} className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-sm text-center">
                  <div className="text-[11px] font-semibold text-stone-500">{type}</div>
                  <div className="text-lg font-extrabold text-stone-900 mt-0.5">
                    Rs. {(analytics.orderTypeBreakdown[type] || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Category Sales & Profit Report */}
            <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
              <h3 className="font-extrabold text-sm mb-3">Category-wise Sales & Profit Report</h3>
              {analytics.categoryBreakdown.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-6">No orders in this period yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-stone-500 border-b border-stone-200">
                      <tr>
                        <th className="py-2 pr-2">Category</th>
                        <th className="py-2 px-2 text-right">Qty</th>
                        <th className="py-2 px-2 text-right">Sales</th>
                        <th className="py-2 px-2 text-right">Cost</th>
                        <th className="py-2 pl-2 text-right">Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.categoryBreakdown.map((c) => (
                        <tr key={c.category} className="border-b border-stone-100 last:border-0">
                          <td className="py-2 pr-2 font-bold">{CATEGORY_EMOJI[c.category] || '🍽️'} {c.category}</td>
                          <td className="py-2 px-2 text-right">{c.qty}</td>
                          <td className="py-2 px-2 text-right font-semibold">Rs. {c.revenue.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right text-stone-500">Rs. {c.cost.toLocaleString()}</td>
                          <td className="py-2 pl-2 text-right font-extrabold text-emerald-600">Rs. {c.profit.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Payment Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
                <h3 className="font-extrabold text-sm mb-3">Payment Breakdown</h3>
                <div className="space-y-3">
                  {['Cash', 'JazzCash', 'Easypaisa'].map((pm) => {
                    const val = analytics.paymentBreakdown[pm] || 0;
                    const pct =
                      analytics.totalSales > 0
                        ? Math.round((val / analytics.totalSales) * 100)
                        : 0;
                    return (
                      <div key={pm}>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span>{pm}</span>
                          <span>
                            Rs. {val.toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pm === 'Cash'
                                ? 'bg-emerald-500'
                                : pm === 'JazzCash'
                                ? 'bg-red-500'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Selling Chart */}
              <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
                <h3 className="font-extrabold text-sm mb-3">Top Selling Items</h3>
                {analytics.topItems.length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-8">
                    No sales data in this period yet.
                  </p>
                ) : (
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.topItems} layout="vertical" margin={{ left: 10, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={110}
                          tick={{ fontSize: 10 }}
                        />
                        <Tooltip formatter={(v) => [`${v} sold`, 'Qty']} />
                        <Bar dataKey="qty" fill="#f59e0b" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Owner Menu Price Manager */}
            <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-sm">Manage Menu Prices & Cost (Live Sync)</h3>
                <span className="text-[11px] text-stone-500">{menuItems.length} items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="text-2xl shrink-0">
                        {item.emoji || CATEGORY_EMOJI[item.category] || '🍽️'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{item.name}</div>
                        <div className="text-[10px] text-stone-500">
                          Sale: <strong>Rs. {item.price}</strong> • Cost: Rs. {item.costPrice || 0} • Profit: <span className="text-emerald-600 font-bold">Rs. {item.price - (item.costPrice || 0)}</span> • Stock: <strong className={(typeof item.stock === 'number' ? item.stock : 50) <= 5 ? 'text-red-600' : 'text-stone-700'}>{typeof item.stock === 'number' ? item.stock : 50}</strong>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setItemForm({
                          name: item.name,
                          category: item.category,
                          price: String(item.price),
                          costPrice: String(item.costPrice || 0),
                          stock: String(typeof item.stock === 'number' ? item.stock : 50),
                          emoji: item.emoji || CATEGORY_EMOJI[item.category] || '🍽️',
                          image: item.image || CATEGORY_IMAGES[item.category] || '',
                        });
                        setShowMenuModal(true);
                      }}
                      className="p-2 rounded-lg bg-white border border-stone-200 text-stone-700 hover:text-amber-600"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Owner Security / Custom PIN Settings */}
            <form onSubmit={handleSavePins} className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-red-600" />
                <h3 className="font-extrabold text-sm">Security Settings (Change PINs)</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">New Owner PIN (min 4 digits)</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newOwnerPinInput}
                    onChange={(e) => setNewOwnerPinInput(e.target.value)}
                    placeholder="Enter new Owner PIN"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Sufyan (Emp 1) New PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newEmpPinInput}
                    onChange={(e) => setNewEmpPinInput(e.target.value)}
                    placeholder="Enter new Sufyan PIN"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">Employee 2 Name</label>
                  <input
                    type="text"
                    value={newEmp2NameInput}
                    onChange={(e) => setNewEmp2NameInput(e.target.value)}
                    placeholder={emp2Name}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">{emp2Name} (Emp 2) New PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newEmp2PinInput}
                    onChange={(e) => setNewEmp2PinInput(e.target.value)}
                    placeholder="Enter new Emp 2 PIN"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-stone-900 text-amber-400 font-bold text-xs"
              >
                Save New PINs & Name
              </button>
            </form>
          </div>
        )}
      </main>

      {/* --- Bottom Navigation Bar (Mobile-First) --- */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-stone-950 text-stone-400 border-t border-stone-800 px-2 py-2">
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-1">
          <button
            onClick={() => setActiveTab('pos')}
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition-all ${
              activeTab === 'pos' ? 'text-amber-400 bg-stone-900' : ''
            }`}
          >
            <UtensilsCrossed className="w-5 h-5" />
            <span className="text-[10px] font-bold">POS</span>
          </button>

          <button
            onClick={() => setActiveTab('cart')}
            className={`relative flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition-all ${
              activeTab === 'cart' ? 'text-amber-400 bg-stone-900' : ''
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] font-bold">Bill</span>
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-4 bg-red-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition-all ${
              activeTab === 'orders' ? 'text-amber-400 bg-stone-900' : ''
            }`}
          >
            <Receipt className="w-5 h-5" />
            <span className="text-[10px] font-bold">Orders</span>
          </button>

          {role === 'owner' ? (
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition-all ${
                activeTab === 'reports' ? 'text-amber-400 bg-stone-900' : ''
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-[10px] font-bold">Reports</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setRole(null);
                setSelectedLoginRole('owner');
                setPinInput('');
              }}
              className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-stone-500"
            >
              <Lock className="w-5 h-5" />
              <span className="text-[10px] font-bold">Owner</span>
            </button>
          )}
        </div>
      </nav>

      {/* ==================== THERMAL RECEIPT & KOT MODAL ==================== */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white text-black w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-2 bg-stone-100 border-b border-stone-200 grid grid-cols-2 gap-1.5">
              <button
                onClick={() => setReceiptMode('customer')}
                className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                  receiptMode === 'customer' ? 'bg-stone-900 text-amber-400' : 'bg-white text-stone-600 border border-stone-200'
                }`}
              >
                Customer Bill
              </button>
              <button
                onClick={() => setReceiptMode('kot')}
                className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                  receiptMode === 'kot' ? 'bg-red-600 text-white' : 'bg-white text-stone-600 border border-stone-200'
                }`}
              >
                KOT (Kitchen)
              </button>
            </div>
            <div className="p-5 font-mono text-xs leading-relaxed" id="thermal-receipt">
              {receiptMode === 'kot' ? (
                <>
                  <div className="text-center border-b border-dashed border-black pb-3 mb-3">
                    <div className="text-lg font-extrabold tracking-tight">KITCHEN ORDER (KOT)</div>
                    <div className="text-xs font-bold mt-1">Order #: {receiptOrder.orderNumber}</div>
                    <div className="text-[11px]">{receiptOrder.orderType} • {formatPKT(receiptOrder.createdAt)}</div>
                  </div>
                  <div className="space-y-2 border-b border-dashed border-black pb-3 mb-3">
                    {(receiptOrder.items || []).map((it, idx) => (
                      <div key={idx} className="flex justify-between text-sm font-extrabold">
                        <span>{it.qty}x {it.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-center text-[10px] font-bold">Prepare Fresh & Fast!</div>
                </>
              ) : (
                <>
                  <div className="text-center border-b border-dashed border-black pb-3 mb-3">
                    <div className="text-[10px] uppercase">{SHOP_INFO.subHeader}</div>
                    <div className="text-lg font-extrabold tracking-tight">
                      {SHOP_INFO.name}
                    </div>
                    <div className="italic text-[10px]">{SHOP_INFO.tagline}</div>
                    <div className="mt-1 text-[10px]">{SHOP_INFO.address}</div>
                    <div className="text-[10px]">
                      {SHOP_INFO.contactPerson}: {SHOP_INFO.phone}
                    </div>
                    <div className="text-[10px] font-bold mt-0.5">
                      JazzCash / Easypaisa: {SHOP_INFO.wallet}
                    </div>
                  </div>

                  <div className="space-y-0.5 border-b border-dashed border-black pb-2 mb-2 text-[11px]">
                    <div className="flex justify-between">
                      <span>Order #:</span>
                      <span className="font-bold">{receiptOrder.orderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date (PKT):</span>
                      <span>{formatPKT(receiptOrder.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-bold">{receiptOrder.orderType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payment:</span>
                      <span className="font-bold">{receiptOrder.paymentMethod}</span>
                    </div>
                    {receiptOrder.customerName && (
                      <div className="flex justify-between">
                        <span>Customer:</span>
                        <span>{receiptOrder.customerName}</span>
                      </div>
                    )}
                    {receiptOrder.customerPhone && (
                      <div className="flex justify-between">
                        <span>Phone:</span>
                        <span>{receiptOrder.customerPhone}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-b border-dashed border-black pb-2 mb-2 space-y-1">
                    <div className="flex justify-between font-bold text-[11px]">
                      <span>Item</span>
                      <span>Amount</span>
                    </div>
                    {(receiptOrder.items || []).map((it, idx) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span className="pr-2">
                          {it.qty}x {it.name}
                        </span>
                        <span className="shrink-0">Rs.{it.price * it.qty}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between text-sm font-extrabold mb-3">
                    <span>TOTAL BILL</span>
                    <span>Rs. {receiptOrder.total}</span>
                  </div>

                  <div className="text-center text-[10px] border-t border-dashed border-black pt-2">
                    <div className="font-bold">{SHOP_INFO.deliveryBadge}</div>
                    <div>Thank you for visiting!</div>
                  </div>
                </>
              )}
            </div>

            <div className="p-3 bg-stone-100 border-t border-stone-200 grid grid-cols-2 gap-2">
              <button
                onClick={() => window.print()}
                className="py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-amber-400" /> Print
              </button>
              <button
                onClick={() => shareOnWhatsApp(receiptOrder)}
                className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" /> WhatsApp
              </button>
              <button
                onClick={() => setReceiptOrder(null)}
                className="col-span-2 py-2 rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADD/EDIT MENU ITEM MODAL (OWNER) ==================== */}
      {showMenuModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMenuItem}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMenuModal(false)}
                className="p-1 text-stone-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Item Name</label>
              <input
                type="text"
                required
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                placeholder="e.g. Zinger Burger"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Category</label>
              <select
                value={itemForm.category}
                onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Sale Price</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={itemForm.price}
                  onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                  placeholder="350"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Cost Price</label>
                <input
                  type="number"
                  min="0"
                  value={itemForm.costPrice}
                  onChange={(e) => setItemForm({ ...itemForm, costPrice: e.target.value })}
                  placeholder="220"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Stock Qty</label>
                <input
                  type="number"
                  min="0"
                  value={itemForm.stock}
                  onChange={(e) => setItemForm({ ...itemForm, stock: e.target.value })}
                  placeholder="50"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Emoji Icon</label>
              <input
                type="text"
                value={itemForm.emoji}
                onChange={(e) => setItemForm({ ...itemForm, emoji: e.target.value })}
                placeholder="🍔"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-stone-900 text-amber-400 font-extrabold text-sm"
            >
              {editingItem ? 'Save Changes' : 'Add to Live Menu'}
            </button>
          </form>
        </div>
      )}

      {/* ==================== DELETE ORDER CONFIRM MODAL ==================== */}
      {deleteConfirmOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-3xl p-5 shadow-2xl text-center space-y-3">
            <Trash2 className="w-10 h-10 text-red-600 mx-auto" />
            <h3 className="font-extrabold text-base">Delete Order?</h3>
            <p className="text-xs text-stone-500">
              Are you sure you want to permanently delete{' '}
              <strong>{deleteConfirmOrder.orderNumber}</strong> (Rs.{' '}
              {deleteConfirmOrder.total})?
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmOrder(null)}
                className="py-2.5 rounded-xl bg-stone-100 text-stone-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteOrder}
                className="py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
