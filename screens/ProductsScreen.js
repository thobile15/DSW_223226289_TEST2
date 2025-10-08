import React, { useEffect, useLayoutEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, Image, StyleSheet, TextInput, Alert } from "react-native";
import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { Ionicons } from "@expo/vector-icons";

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState(""); 
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [filter]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection:'row' }}>
          <TouchableOpacity onPress={() => navigation.navigate("Cart")} style={{ marginRight:16 }}>
            <Ionicons name="cart" size={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={{ marginRight:8 }}>
            <Ionicons name="log-out" size={22} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      Alert.alert("Logout error", err.message);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = filter ? `https://fakestoreapi.com/products/category/${encodeURIComponent(filter)}` : "https://fakestoreapi.com/products";
      const resp = await axios.get(url);
      let list = resp.data;
      if (search.trim()) {
        const s = search.toLowerCase();
        list = list.filter(p => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s));
      }
      setProducts(list);
    } catch (err) {
      Alert.alert("Error fetching products", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const resp = await axios.get("https://fakestoreapi.com/products/categories");
      setCategories(["All", ...resp.data]);
    } catch (err) {
      console.warn("Categories fetch failed", err);
    }
  };

  if (loading) return <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><ActivityIndicator size="large" /></View>;

  return (
    <View style={{ flex:1, padding:12 }}>
      <TextInput value={search} onChangeText={setSearch} onSubmitEditing={fetchProducts} placeholder="Search products..." style={styles.search} />
      <FlatList
        data={categories}
        horizontal
        keyExtractor={(c) => c}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => { setFilter(item === "All" ? "" : item); }} style={[styles.catBtn, filter === (item === "All" ? "" : item) && styles.catBtnActive]}>
            <Text style={{ color: filter === (item === "All" ? "" : item) ? '#fff' : '#000'}}>{item}</Text>
          </TouchableOpacity>
        )}
        style={{ marginBottom:12 }}
        showsHorizontalScrollIndicator={false}
      />

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => navigation.navigate("ProductDetail", { product: item })}>
            <Image source={{ uri: item.image }} style={styles.thumb} resizeMode="contain" />
            <View style={{ flex:1, paddingLeft:10 }}>
              <Text numberOfLines={2} style={{ fontWeight:'bold' }}>{item.title}</Text>
              <Text style={{ marginTop:6 }}>R{Number(item.price).toFixed(2)}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection:'row', padding:12, borderWidth:1, borderColor:'#eee', borderRadius:8, marginBottom:10, backgroundColor:'#fff' },
  thumb: { width:80, height:80 },
  search: { borderWidth:1, borderColor:'#ddd', padding:8, borderRadius:8, marginBottom:8 },
  catBtn: { padding:8, borderRadius:20, borderWidth:1, borderColor:'#ddd', marginRight:8 },
  catBtnActive: { backgroundColor:'#007bff', borderColor:'#007bff' }
});
