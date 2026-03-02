import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, StyleSheet, ActivityIndicator, TextInput, Modal, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function ProductsScreen() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');

    const [editingId, setEditingId] = useState(null);

    const loadProducts = async () => {
        try {
            setLoading(true);

            const token = await AsyncStorage.getItem('token');

            const res = await api.get('/products', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setProducts(res.data);

        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const saveProduct = async () => {
        try {
            const token = await AsyncStorage.getItem('token');

            if (editingId) {
                // UPDATE
                await api.patch(`/products/${editingId}`, {
                    name,
                    price: parseFloat(price),
                    stock: parseInt(stock),
                }, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
            } else {
                // CREATE
                await api.post('/products', {
                    name,
                    description: '',
                    price: parseFloat(price),
                    stock: parseInt(stock),
                    sku: Date.now().toString()
                }, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
            }

            setModalVisible(false);
            setEditingId(null);
            setName('');
            setPrice('');
            setStock('');
            loadProducts();

        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Error al guardar el producto";
            Alert.alert("Error", message);
        }
    };

    const deleteProduct = async (id) => {
        try {
            const token = await AsyncStorage.getItem('token');

            await api.delete(`/products/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            loadProducts();

        } catch (error) {
            console.log(error.response?.data);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Cargando productos...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={products}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text style={styles.title}>{item.name}</Text>
                        <Text>Precio: ${item.price}</Text>
                        <Text>Stock: {item.stock}</Text>
                        <Button
                            title="Editar"
                            onPress={() => {
                                setEditingId(item.id);
                                setName(item.name);
                                setPrice(item.price.toString());
                                setStock(item.stock.toString());
                                setModalVisible(true);
                            }}
                        />
                        <Button
                            title="Eliminar"
                            color="red"
                            onPress={() => deleteProduct(item.id)}
                        />
                    </View>
                )}
            />
            <Button title="Recargar" onPress={loadProducts} />
            <Button title="Agregar producto" onPress={() => setModalVisible(true)} />

            <Modal visible={modalVisible} animationType="slide">
                <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
                    <TextInput
                        placeholder="Nombre"
                        value={name}
                        onChangeText={setName}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Precio"
                        value={price}
                        onChangeText={setPrice}
                        keyboardType="numeric"
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Stock"
                        value={stock}
                        onChangeText={setStock}
                        keyboardType="numeric"
                        style={styles.input}
                    />
                    <Button
                        title={editingId ? "Actualizar" : "Guardar"}
                        onPress={saveProduct}
                    />
                    <Button title="Cancelar" onPress={() => setModalVisible(false)} />
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: {
        padding: 15,
        borderWidth: 1,
        marginBottom: 10,
        borderRadius: 8
    },
    title: {
        fontWeight: 'bold',
        fontSize: 16
    },
    input: {
        borderWidth: 1,
        marginBottom: 10,
        padding: 10,
        borderRadius: 5
    }
});