import React, { createContext, useContext, useState, useEffect } from 'react';
import { getInventory, getSuppliers } from '../services/api';
const DataContext = createContext();
export const useInventory = () => useContext(DataContext);
export const DataProvider = ({ children }) => {
    const [inventory, setInventory] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }
        const fetchData = async () => {
            try {
                const [invRes, supRes] = await Promise.all([
                    getInventory(),
                    getSuppliers(),
                ]);
                setInventory(invRes.data.data);
                setSuppliers(supRes.data.data);
            } catch (err) {
                console.error('DataContext fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    const getTotalProducts = () => inventory.length;
    const getTotalQuantity = () => inventory.reduce((sum, item) => sum + (item.stock || 0), 0);
    const getTotalValue = () => inventory.reduce((sum, item) => sum + (item.stock || 0) * (item.price || 0), 0);
    const getLowStockCount = () => inventory.filter(i => i.status === 'low_stock').length;
    const getTotalSuppliers = () => suppliers.length;
    const getTotalSuppliersStatus = () => suppliers.filter(i => i.status === 'Active').length;
    const getTotalSuppliersStatus2 = () => suppliers.filter(i => i.status === 'Pending').length;
    return (
        <DataContext.Provider value={{
            inventory,
            suppliers,
            setInventory,
            loading,
            getTotalProducts,
            getTotalQuantity,
            getTotalValue,
            getLowStockCount,
            getTotalSuppliers,
            getTotalSuppliersStatus,
            getTotalSuppliersStatus2
        }}>
            {children}
        </DataContext.Provider>
    );
};