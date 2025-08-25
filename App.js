// App.js — Maharaja Mix React Native app (Expo-ready)
// Features: Home -> Cart -> Checkout (GPay UPI QR + COD) -> Order Success
// Notes:
// 1) Use with Expo: npm create expo@latest maharaja-mix && replace App.js with this file
// 2) Install deps: npm i react-native-qrcode-svg
// 3) Run: npx expo start

import React, { useMemo, useState } from "react";
import { SafeAreaView, View, Text, Image, Pressable, ScrollView, TextInput, Alert } from "react-native";
import QRCode from "react-native-qrcode-svg";

// --- Brand palette
const color = {
  bg: "#FFF7E6",
  primary: "#B45309", // amber-700
  primaryDark: "#92400E",
  accent: "#7C1D1D", // maroon
  card: "#FFFFFF",
  border: "#E5E7EB",
  text: "#111827",
  subtext: "#6B7280",
};

const PRODUCT = {
  id: "mm-200g",
  name: "Maharaja Mix — Dry Fruits Powder",
  subtitle: "Premium stamina & energy blend • 100% Natural • No Added Sugar",
  price: 499,
  mrp: 599,
  weight: "200 g",
  image: "https://images.unsplash.com/photo-1604908554038-516c0714d34a?w=1200&q=60", // placeholder hero
  ingredients: ["Almonds","Cashews","Walnuts","Pistachios","Dates","Raisins","Saffron","Cardamom"],
};

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

export default function App() {
  const [screen, setScreen] = useState("home"); // home | cart | checkout | success
  const [cart, setCart] = useState([]);
  const [qty, setQty] = useState(1);

  // Checkout form (minimal)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("GPay"); // GPay | COD

  const addToCart = () => {
    const item = { id: PRODUCT.id, name: PRODUCT.name, price: PRODUCT.price, weight: PRODUCT.weight, qty };
    setCart((list) => {
      const i = list.findIndex((x) => x.id === item.id);
      if (i >= 0) {
        const copy = [...list];
        copy[i].qty += qty; return copy;
      }
      return [...list, item];
    });
    setScreen("cart");
  };

  const setItemQty = (id, q) => setCart((l) => l.map((x) => x.id===id? { ...x, qty: Math.max(1, q||1) } : x));
  const removeItem = (id) => setCart((l) => l.filter((x)=>x.id!==id));

  const subtotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart]);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + gst;

  const validCheckout = () => name && /^\d{10}$/.test(phone) && address && /^\d{6}$/.test(pincode) && cart.length>0;

  const placeOrder = () => {
    if (!validCheckout()) {
      Alert.alert("Incomplete", "Please fill name, 10-digit phone, address & 6-digit pincode.");
      return;
    }
    if (paymentMethod === "COD") {
      setScreen("success");
      return;
    }
    // For GPay flow, user scans and taps Confirm Paid
    Alert.alert("Pay with Google Pay", "Scan the QR code, complete payment, then press 'I have paid'.");
  };

  const confirmPaid = () => {
    // In a real app, verify on server. For v1 we trust user action.
    setScreen("success");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header onCart={()=>setScreen("cart")} items={cart.reduce((n,i)=>n+i.qty,0)} />
      {screen === "home" && (
        <Home qty={qty} setQty={setQty} addToCart={addToCart} />
      )}
      {screen === "cart" && (
        <Cart 
          cart={cart} setItemQty={setItemQty} removeItem={removeItem}
          subtotal={subtotal} shipping={shipping} gst={gst} total={total}
          onCheckout={()=>setScreen("checkout")} onBack={()=>setScreen("home")} 
        />
      )}
      {screen === "checkout" && (
        <Checkout 
          name={name} setName={setName}
          phone={phone} setPhone={setPhone}
          address={address} setAddress
          pincode={pincode} setPincode={setPincode}
          paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod}
          total={total}
          onPlace={placeOrder}
          gpayUPI="hemantsingh1231-1@okaxis"
          onConfirmPaid={confirmPaid}
        />
      )}
      {screen === "success" && (
        <Success total={total} method={paymentMethod} onHome={()=>{setCart([]); setScreen("home");}} />
      )}
    </SafeAreaView>
  );
}

function Header({ onCart, items }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.border, backgroundColor: color.bg }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 20, fontWeight: "800", color: color.accent }}>Maharaja Mix</Text>
        <Pressable onPress={onCart} style={{ backgroundColor: color.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 }}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>Cart • {items}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Home({ qty, setQty, addToCart }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <View style={{ backgroundColor: color.card, borderRadius: 18, borderWidth: 1, borderColor: color.border, overflow: "hidden" }}>
        <Image source={{ uri: PRODUCT.image }} style={{ width: "100%", height: 220 }} resizeMode="cover" />
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: color.text }}>{PRODUCT.name}</Text>
          <Text style={{ marginTop: 6, color: color.subtext }}>{PRODUCT.subtitle}</Text>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12, marginTop: 12 }}>
            <Text style={{ fontSize: 24, fontWeight: "900", color: color.accent }}>{inr(PRODUCT.price)}</Text>
            <Text style={{ textDecorationLine: "line-through", color: color.subtext }}>{inr(PRODUCT.mrp)}</Text>
            <Text style={{ color: "#065f46", fontWeight: "700" }}>Save {inr(PRODUCT.mrp - PRODUCT.price)}</Text>
          </View>
          <Text style={{ marginTop: 6, color: color.subtext }}>Net Wt: {PRODUCT.weight}</Text>
          <Text style={{ marginTop: 14, fontWeight: "700" }}>Ingredients</Text>
          <Text style={{ color: color.subtext }}>{PRODUCT.ingredients.join(", ")}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ color: color.subtext }}>Qty</Text>
              <QtyInput value={qty} onChange={setQty} />
            </View>
            <Pressable onPress={addToCart} style={{ backgroundColor: color.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14 }}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>Add to Cart</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function QtyInput({ value, onChange }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: color.border, borderRadius: 12, overflow: "hidden" }}>
      <Pressable onPress={() => onChange(Math.max(1, value - 1))} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
        <Text style={{ fontSize: 18 }}>−</Text>
      </Pressable>
      <Text style={{ minWidth: 36, textAlign: "center", fontWeight: "700" }}>{value}</Text>
      <Pressable onPress={() => onChange(value + 1)} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
        <Text style={{ fontSize: 18 }}>＋</Text>
      </Pressable>
    </View>
  );
}

function Cart({ cart, setItemQty, removeItem, subtotal, shipping, gst, total, onCheckout, onBack }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Pressable onPress={onBack} style={{ marginBottom: 8 }}><Text style={{ color: color.primaryDark }}>← Continue Shopping</Text></Pressable>
      <View style={{ backgroundColor: color.card, borderRadius: 18, borderWidth: 1, borderColor: color.border, padding: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "800", marginBottom: 12 }}>Your Cart</Text>
        {cart.length === 0 ? (
          <Text style={{ color: color.subtext }}>Cart is empty.</Text>
        ) : (
          <>
            {cart.map((it) => (
              <View key={it.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: color.border }}>
                <View>
                  <Text style={{ fontWeight: "700" }}>{it.name}</Text>
                  <Text style={{ color: color.subtext }}>{it.weight}</Text>
                  <View style={{ marginTop: 6 }}>
                    <QtyInput value={it.qty} onChange={(q)=>setItemQty(it.id, q)} />
                  </View>
                  <Pressable onPress={()=>removeItem(it.id)} style={{ marginTop: 6 }}>
                    <Text style={{ color: "#b91c1c" }}>Remove</Text>
                  </Pressable>
                </View>
                <Text style={{ fontWeight: "800" }}>{inr(it.qty * it.price)}</Text>
              </View>
            ))}
            <View style={{ marginTop: 12 }}>
              <Row label="Subtotal" value={inr(subtotal)} />
              <Row label="Shipping" value={shipping===0?"FREE":inr(shipping)} />
              <Row label="GST (5%)" value={inr(gst)} />
              <Row label="Total" value={inr(total)} bold />
            </View>
            <Pressable onPress={onCheckout} style={{ backgroundColor: color.primary, marginTop: 16, paddingVertical: 12, borderRadius: 14 }}>
              <Text style={{ color: "#fff", textAlign: "center", fontWeight: "800" }}>Proceed to Checkout</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 4 }}>
      <Text style={{ color: color.subtext, fontWeight: bold?"800":"600" }}>{label}</Text>
      <Text style={{ fontWeight: bold?"900":"700" }}>{value}</Text>
    </View>
  );
}

function Checkout({ name, setName, phone, setPhone, address, setAddress, pincode, setPincode, paymentMethod, setPaymentMethod, total, onPlace, gpayUPI, onConfirmPaid }) {
  const upiLink = `upi://pay?pa=${encodeURIComponent(gpayUPI)}&pn=${encodeURIComponent("Maharaja Mix")}&am=${encodeURIComponent(total)}&cu=INR&tn=${encodeURIComponent("Order Payment")}`;
  
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <View style={{ backgroundColor: color.card, borderRadius: 18, borderWidth: 1, borderColor: color.border, padding: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "800", marginBottom: 12 }}>Checkout</Text>
        <Text style={{ fontWeight: "700", marginBottom: 6 }}>Shipping Details</Text>
        <Input placeholder="Full Name" value={name} onChangeText={setName} />
        <Input placeholder="Phone (10 digits)" keyboardType="number-pad" value={phone} onChangeText={setPhone} />
        <Input placeholder="Full Address" value={address} onChangeText={setAddress} />
        <Input placeholder="Pincode (6 digits)" keyboardType="number-pad" value={pincode} onChangeText={setPincode} />
        <Text style={{ fontWeight: "700", marginTop: 12, marginBottom: 6 }}>Payment Method</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Tag selected={paymentMethod==="GPay"} onPress={()=>setPaymentMethod("GPay")}>Google Pay (UPI)</Tag>
          <Tag selected={paymentMethod==="COD"} onPress={()=>setPaymentMethod("COD")}>Cash on Delivery</Tag>
        </View>
        {paymentMethod === "GPay" && (
          <View style={{ marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: color.border }}>
            <Text style={{ fontWeight: "700", marginBottom: 8 }}>Scan & Pay with Google Pay</Text>
            <Text style={{ color: color.subtext, marginBottom: 8 }}>UPI ID: {gpayUPI}</Text>
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              <QRCode value={upiLink} size={180} />
            </View>
            <Pressable onPress={()=>onConfirmPaid()} style={{ backgroundColor: "#2563eb", paddingVertical: 12, borderRadius: 12 }}>
              <Text style={{ color: "#fff", textAlign: "center", fontWeight: "800" }}>I have paid with GPay</Text>
            </Pressable>
            <Text style={{ marginTop: 8, color: color.subtext, fontSize: 12, textAlign: "center" }}>After payment, tap the button to confirm your order.</Text>
          </View>
        )}
        <View style={{ marginTop: 16 }}>
          <Row label="Order Total" value={inr(total)} bold />
          <Pressable onPress={onPlace} style={{ backgroundColor: color.primary, marginTop: 12, paddingVertical: 12, borderRadius: 14 }}>
            <Text style={{ color: "#fff", textAlign: "center", fontWeight: "800" }}>{paymentMethod==="COD"?"Place COD Order":"Pay & Place Order"}</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function Success({ total, method, onHome }) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16 }}>
      <View style={{ backgroundColor: color.card, borderRadius: 18, borderWidth: 1, borderColor: color.border, padding: 16, width: "100%" }}>
        <Text style={{ fontSize: 22, fontWeight: "900", color: "#047857", textAlign: "center" }}>Order Confirmed ✅</Text>
        <Text style={{ textAlign: "center", marginTop: 8 }}>Payment Method: <Text style={{ fontWeight: "800" }}>{method}</Text></Text>
        <Text style={{ textAlign: "center", marginTop: 4 }}>Amount: <Text style={{ fontWeight: "800" }}>{inr(total)}</Text></Text>
        <Pressable onPress={onHome} style={{ backgroundColor: color.primary, marginTop: 16, paddingVertical: 12, borderRadius: 14 }}>
          <Text style={{ color: "#fff", textAlign: "center", fontWeight: "800" }}>Back to Home</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Input(props) {
  return (
    <TextInput {...props} style={{ borderWidth: 1, borderColor: color.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8, backgroundColor: "#fff" }} />
  );
}

function Tag({ children, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: selected? color.primary : color.border, backgroundColor: selected? "#FEF3C7" : "#fff" }}>
      <Text style={{ color: selected? color.primaryDark : color.text, fontWeight: "700" }}>{children}</Text>
    </Pressable>
  );
}
