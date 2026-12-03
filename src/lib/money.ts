// Đơn vị làm tròn nhỏ nhất cho tiền (VNĐ) – giúp chuyển khoản dễ dàng, không có số lẻ.
export const MONEY_STEP = 500;

/** Làm tròn tới bội số 500đ gần nhất (VD: 15.249 -> 15.000, 15.250 -> 15.500). */
export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  const rounded = Math.round(amount / MONEY_STEP) * MONEY_STEP;
  return rounded === 0 ? 0 : rounded; // tránh -0
}

/** Làm tròn LÊN tới bội số 500đ (dùng khi chia tiền để mỗi người góp đủ). */
export function roundMoneyUp(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  const rounded = Math.ceil(amount / MONEY_STEP) * MONEY_STEP;
  return rounded === 0 ? 0 : rounded;
}

/** Hiển thị tiền theo chuẩn: 15.500đ (không bao giờ hiện phần thập phân). */
export function formatMoney(amount: number): string {
  const value = Math.round(amount || 0);
  return `${new Intl.NumberFormat("vi-VN").format(value === 0 ? 0 : value)}đ`;
}
