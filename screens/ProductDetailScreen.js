import React, { useEffect, useState } from "react";
import { View, Text, Image, Button, StyleSheet, Alert, TextInput } from "react-native";
import { ref, set, get, child, onValue, update } from "firebase/database";
import { db, auth } from "../firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const [quantity, setQuantity] = useState("1");

  const addToCart = async () => {
    const qty = Math.max(1, parseInt(quantity) || 1);
    try {
      const uid = auth.currentUser.uid;
      const itemRef = ref(db, `carts/${uid}/${product.id}`);

      
      const snapshot = await get(itemRef);
      if (snapshot.exists()) {
        const existing = snapshot.val();
        const newQty = (existing.quantity || 0) + qty;
        await set(itemRef, { ...existing, quantity: newQty });
      } else {
        await set(itemRef, {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: qty
        });
      }
      
      Alert.alert("Added", `${product.title} added to cart.`);
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>R{Number(product.price).toFixed(2)}</Text>
      <Text style={{ marginVertical:12 }}>{product.description}</Text>

      <View style={{ flexDirection:'row', alignItems:'center', marginBottom:12 }}>
        <Text>Qty: </Text>
        <TextInput value={String(quantity)} onChangeText={setQuantity} keyboardType="numeric" style={styles.qtyInput} />
      </View>
      <Button title="Add to Cart" onPress={addToCart} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16 },
  image: { width:'100%', height:250, marginBottom:12 },
  title: { fontSize:18, fontWeight:'bold' },
  price: { fontSize:16, marginVertical:6 },
  qtyInput: { borderWidth:1, borderColor:'#ccc', padding:6, width:80, borderRadius:6 }
});
