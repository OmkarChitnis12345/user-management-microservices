import styles from "./ConfirmDialog.module.css";

export default function ConfirmDialog({
  user,
  onConfirm,
  onCancel,
  loading,
  title = "Delete User?",
  message,
  confirmLabel = "Delete User",
}) {
  if (!user && !message) return null;
  const defaultMessage = user
    ? `Are you sure you want to delete ${user.firstName} ${user.lastName}? This action cannot be undone.`
    : "Are you sure you want to delete this item?";
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>⚠️</div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.msg}>
        {message ?? defaultMessage}
      </p>
      <div className={styles.actions}>
        <button className={styles.cancelBtn} onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button className={styles.deleteBtn} onClick={onConfirm} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : confirmLabel}
        </button>
      </div>
    </div>
  );
}
