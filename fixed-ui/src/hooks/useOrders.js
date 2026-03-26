import { useState, useCallback, useEffect } from "react";
import { orderService } from "../services/api";

export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.getAll();
      const items = response?.data ?? [];
      setOrders(items);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const createOrder = useCallback(async (payload) => {
    setLoading(true);
    try {
      const response = await orderService.create(payload);
      const newOrder = response?.data;
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateOrder = useCallback(async (id, payload) => {
    setLoading(true);
    try {
      const response = await orderService.update(id, payload);
      const updated = response?.data;
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      return updated;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteOrder = useCallback(async (id) => {
    setLoading(true);
    try {
      await orderService.delete(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } finally {
      setLoading(false);
    }
  }, []);

  return { orders, loading, error, createOrder, updateOrder, deleteOrder, refetch: fetchOrders };
}
