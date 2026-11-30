export type TransactionType = "income" | "expense";

export type TransactionIcon = "food" | "work" | "car" | "shop" | "home" | "health" | "other";

export type Category = {
  id: string;
  name: string;
  icon: TransactionIcon;
  color: string;
  type: TransactionType;
};

export type Transaction = {
  id: string;
  title: string;
  category: string;
  categoryId?: string | null;
  amount: number;
  type: TransactionType;
  date: string; // ISO date string YYYY-MM-DD
  icon: TransactionIcon;
  color: string;
  notes?: string;
};

export type Budget = {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  month: string; // YYYY-MM-01
  icon: TransactionIcon;
  color: string;
};

export type NavPage = "overview" | "transactions" | "analytics" | "budgets";
