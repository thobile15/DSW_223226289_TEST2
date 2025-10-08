import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";

export default function ProductItem({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Image source={{ uri: item.image }} style={styles.img} />
      <View style={{ flex:1, paddingLeft:10 }}>
        <Text numberOfLines={2} style={{ fontWeight:'bold' }}>{item.title}</Text>
        <Text>R{Number(item.price).toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection:'row', padding:12, borderWidth:1, borderColor:'#eee', borderRadius:8, marginBottom:10, backgroundColor:'#fff' },
  img: { width:80, height:80 }
});
