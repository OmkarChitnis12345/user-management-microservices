import { useEffect, useState } from "react";
import styles from "./UserForm.module.css";

const ORDER_STATUSES = ["Created", "Processing", "Shipped", "Delivered", "Cancelled"];

const empty = {
  userId: "",
  productName: "",
  quantity: 1,
  unitPrice: 1,
  status: "Created",
};

export default function OrderForm({ users, initialData, loading, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        userId: String(initialData.userId),
        productName: initialData.productName ?? "",
        quantity: initialData.quantity ?? 1,
        unitPrice: initialData.unitPrice ?? 1,
        status: initialData.status ?? "Created",
      });
    } else {
      setForm({ ...empty, userId: users[0] ? String(users[0].id) : "" });
    }
    setErrors({});
  }, [initialData, users]);

  const validate = () => {
    const e = {};
    if (!form.userId) e.userId = "User is required";
    if (!form.productName.trim()) e.productName = "Product name is required";
    if (Number(form.quantity) <= 0) e.quantity = "Quantity must be greater than 0";
    if (Number(form.unitPrice) <= 0) e.unitPrice = "Unit price must be greater than 0";
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await onSubmit({
      userId: Number(form.userId),
      productName: form.productName.trim(),
      quantity: Number(form.quantity),
      unitPrice: Number(form.unitPrice),
      status: form.status,
    });
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.formHeader}>
        <div className={styles.formIcon}>📦</div>
        <div>
          <h2 className={styles.formTitle}>{initialData ? "Edit Order" : "Create Order"}</h2>
          <p className={styles.formSubtitle}>Orders are linked to users by user ID.</p>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>User</label>
          <select
            className={styles.select}
            value={form.userId}
            onChange={(e) => setForm((p) => ({ ...p, userId: e.target.value }))}
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.lastName} (ID {u.id})
              </option>
            ))}
          </select>
          {errors.userId && <span className={styles.errorMsg}>{errors.userId}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Status</label>
          <select
            className={styles.select}
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Product Name</label>
        <input
          className={styles.input}
          value={form.productName}
          onChange={(e) => setForm((p) => ({ ...p, productName: e.target.value }))}
          placeholder="Laptop, Keyboard, Mouse..."
        />
        {errors.productName && <span className={styles.errorMsg}>{errors.productName}</span>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Quantity</label>
          <input
            type="number"
            min="1"
            className={styles.input}
            value={form.quantity}
            onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
          />
          {errors.quantity && <span className={styles.errorMsg}>{errors.quantity}</span>}
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Unit Price</label>
          <input
            type="number"
            min="1"
            step="0.01"
            className={styles.input}
            value={form.unitPrice}
            onChange={(e) => setForm((p) => ({ ...p, unitPrice: e.target.value }))}
          />
          {errors.unitPrice && <span className={styles.errorMsg}>{errors.unitPrice}</span>}
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className={styles.submitBtn} disabled={loading || users.length === 0}>
          {initialData ? "Update Order" : "Create Order"}
        </button>
      </div>
    </form>
  );
}
