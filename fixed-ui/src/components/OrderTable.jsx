import styles from "./UserTable.module.css";

export default function OrderTable({ orders, users, loading, onEdit, onDelete }) {
  const userNameById = new Map(users.map((u) => [u.id, `${u.firstName} ${u.lastName}`]));

  if (loading) {
    return (
      <div className={styles.emptyState}>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h3>No orders found</h3>
        <p>Create your first order to get started</p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Order #</th>
            <th>Product</th>
            <th>User</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.orderNumber}</td>
              <td>{order.productName}</td>
              <td>{userNameById.get(order.userId) ?? `User ${order.userId}`}</td>
              <td>{order.quantity}</td>
              <td>${Number(order.unitPrice).toFixed(2)}</td>
              <td>${Number(order.totalAmount).toFixed(2)}</td>
              <td>{order.status}</td>
              <td>
                <div className={styles.actions}>
                  <button className={styles.editBtn} onClick={() => onEdit(order)}>✏️</button>
                  <button className={styles.deleteBtn} onClick={() => onDelete(order)}>🗑️</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
