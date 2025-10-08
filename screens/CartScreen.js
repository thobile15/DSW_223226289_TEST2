import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { ref, onValue, set, remove } from "firebase/database";
import { db, auth } from "../firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function CartScreen() {
  const [cart, setCart] = useState({});

  useEffect(() => {
    const uid = auth.currentUser.uid;
    const cartRef = ref(db, `carts/${uid}`);
    const unsubscribe = onValue(cartRef, (snap) => {
      const val = snap.val() || {};
      setCart(val);
      
      AsyncStorage.setItem("cart", JSON.stringify(val)).catch(() => {});
    }, (err) => {
      console.warn("cart listener err", err);
      loadLocalCart();
    });

    return () => unsubscribe();
  }, []);

  const loadLocalCart = async () => {
    const saved = await AsyncStorage.getItem("cart");
    if (saved) setCart(JSON.parse(saved));
  };

  const changeQty = async (productId, delta) => {
    try {
      const uid = auth.currentUser.uid;
      const itemRef = ref(db, `carts/${uid}/${productId}`);
      const existing = cart[productId];
      if (!existing) return;
      const newQty = (existing.quantity || 1) + delta;
      if (newQty <= 0) {
        await remove(itemRef);
      } else {
        await set(itemRef, { ...existing, quantity: newQty });
      }
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  const removeItem = async (productId) => {
    try {
      const uid = auth.currentUser.uid;
      const itemRef = ref(db, `carts/${uid}/${productId}`);
      await remove(itemRef);
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  const items = Object.values(cart);
  const total = items.reduce((s, it) => s + (it.price * (it.quantity || 0)), 0);

  if (items.length === 0) {
    return (
      <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
        <Text>Your cart is empty</Text>
      </View>
    );
  }

  return (
    <View style={{ flex:1, padding:12 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.image }} style={styles.thumb} />
            <View style={{ flex:1, paddingLeft:10 }}>
              <Text numberOfLines={2} style={{ fontWeight:'bold' }}>{item.title}</Text>
              <Text>R{Number(item.price).toFixed(2)}</Text>
              <View style={{ flexDirection:'row', marginTop:8, alignItems:'center' }}>
                <TouchableOpacity onPress={() => changeQty(item.id, -1)} style={styles.qtBtn}><Text>-</Text></TouchableOpacity>
                <Text style={{ marginHorizontal:10 }}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => changeQty(item.id, 1)} style={styles.qtBtn}><Text>+</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => removeItem(item.id)} style={{ marginLeft:12 }}>
                  <Text style={{ color:'red' }}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ justifyContent:'center' }}>
              <Text>R{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          </View>
        )}
      />
      <View style={{ padding:12, borderTopWidth:1, borderColor:'#eee' }}>
        <Text style={{ fontSize:18, fontWeight:'bold' }}>Total: R{total.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection:'row', padding:10, borderWidth:1, borderColor:'#eee', borderRadius:8, marginBottom:10, backgroundColor:'#fff' },
  thumb: { width:70, height:70 },
  qtBtn: { borderWidth:1, borderColor:'#ddd', padding:6, borderRadius:6 }
});
