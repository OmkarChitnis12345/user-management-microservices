import { useState, useMemo } from "react";
import UserForm from "./components/UserForm";
import UserTable from "./components/UserTable";
import OrderForm from "./components/OrderForm";
import OrderTable from "./components/OrderTable";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";
import { ToastContainer, useToast } from "./components/Toast";
import { useUsers } from "./hooks/useUsers";
import { useOrders } from "./hooks/useOrders";
import styles from "./App.module.css";

export default function App() {
  const { users, loading, createUser, updateUser, deleteUser } = useUsers();
  const {
    orders,
    loading: ordersLoading,
    createOrder,
    updateOrder,
    deleteOrder,
  } = useOrders();
  const { toasts, addToast } = useToast();

  const [activePage, setActivePage] = useState("users");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterRole, setFilterRole] = useState("All");

  const filtered = useMemo(() => {
    if (activePage === "orders") {
      return orders.filter((o) => {
        const q = search.toLowerCase();
        const userName = users.find((u) => u.id === o.userId);
        const matchSearch =
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.productName.toLowerCase().includes(q) ||
          `${userName?.firstName ?? ""} ${userName?.lastName ?? ""}`.toLowerCase().includes(q);
        const matchStatus = filterStatus === "All" || o.status === filterStatus;
        return matchSearch && matchStatus;
      });
    }

    return users.filter((u) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department ?? "").toLowerCase().includes(q);
      const matchStatus = filterStatus === "All" || u.status === filterStatus;
      const matchRole = filterRole === "All" || u.role === filterRole;
      return matchSearch && matchStatus && matchRole;
    });
  }, [activePage, users, orders, search, filterStatus, filterRole]);

  const stats = useMemo(() => ({
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === "Active").length,
    totalOrders: orders.length,
    orderValue: orders.reduce((sum, o) => sum + Number(o.totalAmount ?? 0), 0),
  }), [users, orders]);

  const handleCreate = async (data) => {
    setActionLoading(true);
    try {
      await createUser(data);
      setShowCreateModal(false);
      addToast(`${data.firstName} ${data.lastName} created successfully!`);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async (data) => {
    setActionLoading(true);
    try {
      await updateUser(editingUser.id, data);
      setEditingUser(null);
      addToast("User updated successfully!");
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteUser(deletingUser.id);
      addToast(`${deletingUser.firstName} ${deletingUser.lastName} deleted.`, "info");
      setDeletingUser(null);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateOrder = async (data) => {
    setActionLoading(true);
    try {
      await createOrder(data);
      setShowCreateModal(false);
      addToast("Order created successfully!");
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditOrder = async (data) => {
    setActionLoading(true);
    try {
      await updateOrder(editingOrder.id, data);
      setEditingOrder(null);
      addToast("Order updated successfully!");
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteOrder = async () => {
    setActionLoading(true);
    try {
      await deleteOrder(deletingOrder.id);
      addToast(`Order ${deletingOrder.orderNumber} deleted.`, "info");
      setDeletingOrder(null);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>⚡</div>
            <div>
              <h1 className={styles.brandName}>UserHub</h1>
              <span className={styles.brandTag}>User Management System</span>
            </div>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.filters}>
              <button
                className={styles.filterSelect}
                onClick={() => setActivePage("users")}
              >
                Users
              </button>
              <button
                className={styles.filterSelect}
                onClick={() => setActivePage("orders")}
              >
                Orders
              </button>
            </div>
            <span className={styles.apiTag}>
              <span className={styles.apiDot} style={{ background: "#22c55e" }} />
              Microservices Connected
            </span>
            <button
              className={styles.createBtn}
              onClick={() => setShowCreateModal(true)}
            >
              <span>＋</span> {activePage === "users" ? "New User" : "New Order"}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.statsGrid}>
          {[
            { label: "Total Users", value: stats.totalUsers, icon: "👥" },
            { label: "Active Users", value: stats.activeUsers, icon: "✅" },
            { label: "Total Orders", value: stats.totalOrders, icon: "📦" },
            { label: "Order Value", value: `$${stats.orderValue.toFixed(0)}`, icon: "💰" },
          ].map((s) => (
            <div key={s.label} className={styles.statCard}>
              <span className={styles.statIcon}>{s.icon}</span>
              <div>
                <div className={styles.statValue}>{s.value}</div>
                <div className={styles.statLabel}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              placeholder="Search by name, email, department…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className={styles.clearSearch} onClick={() => setSearch("")}>✕</button>
            )}
          </div>
          <div className={styles.filters}>
            <select
              className={styles.filterSelect}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              {(activePage === "users"
                ? ["All", "Active", "Inactive"]
                : ["All", "Created", "Processing", "Shipped", "Delivered", "Cancelled"]
              ).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {activePage === "users" && (
              <select
                className={styles.filterSelect}
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                {["All", "Admin", "Manager", "User", "Viewer"].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className={styles.resultsBar}>
          <span className={styles.resultsCount}>
            {filtered.length} user{filtered.length !== 1 ? "s" : ""}
            {search || filterStatus !== "All" || filterRole !== "All" ? " found" : " total"}
          </span>
        </div>

        {activePage === "users" ? (
          <UserTable
            users={filtered}
            loading={loading}
            onEdit={setEditingUser}
            onDelete={setDeletingUser}
          />
        ) : (
          <OrderTable
            orders={filtered}
            users={users}
            loading={ordersLoading}
            onEdit={setEditingOrder}
            onDelete={setDeletingOrder}
          />
        )}
      </main>

      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)}>
        {activePage === "users" ? (
          <UserForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateModal(false)}
            loading={actionLoading}
          />
        ) : (
          <OrderForm
            users={users}
            onSubmit={handleCreateOrder}
            onCancel={() => setShowCreateModal(false)}
            loading={actionLoading}
          />
        )}
      </Modal>

      <Modal open={!!editingUser} onClose={() => setEditingUser(null)}>
        <UserForm
          initialData={editingUser}
          onSubmit={handleEdit}
          onCancel={() => setEditingUser(null)}
          loading={actionLoading}
        />
      </Modal>

      <Modal open={!!deletingUser} onClose={() => setDeletingUser(null)}>
        <ConfirmDialog
          user={deletingUser}
          onConfirm={handleDelete}
          onCancel={() => setDeletingUser(null)}
          loading={actionLoading}
        />
      </Modal>

      <Modal open={!!editingOrder} onClose={() => setEditingOrder(null)}>
        <OrderForm
          users={users}
          initialData={editingOrder}
          onSubmit={handleEditOrder}
          onCancel={() => setEditingOrder(null)}
          loading={actionLoading}
        />
      </Modal>

      <Modal open={!!deletingOrder} onClose={() => setDeletingOrder(null)}>
        <ConfirmDialog
          onConfirm={handleDeleteOrder}
          onCancel={() => setDeletingOrder(null)}
          loading={actionLoading}
          title="Delete Order?"
          confirmLabel="Delete Order"
          message={`Are you sure you want to delete order ${deletingOrder?.orderNumber}?`}
        />
      </Modal>

      <ToastContainer toasts={toasts} />
    </div>
  );
}
