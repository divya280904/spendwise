"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import type { Transaction, NavPage, TransactionIcon, TransactionType } from "@/types";
import { supabase } from "./supabase/client";
import { useAuth } from "./auth";

type CategoryRecord = {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  type?: string;
  user_id?: string | null;
};

type TransactionRecord = {
  id: string;
  title: string;
  amount: number | string;
  type: TransactionType;
  category_id: string | null;
  transaction_date: string;
  notes: string | null;
  user_id?: string | null;
  created_at?: string;
};

const DEFAULT_CATEGORIES: Array<{ name: string; icon: TransactionIcon; color: string; type: TransactionType }> = [
  { name: "Food & Dining", icon: "food", color: "#7c9c84", type: "expense" },
  { name: "Shopping", icon: "shop", color: "#e6b77c", type: "expense" },
  { name: "Transport", icon: "car", color: "#8ea7d5", type: "expense" },
  { name: "Bills", icon: "home", color: "#c5a3d6", type: "expense" },
  { name: "Health", icon: "health", color: "#f4a7a7", type: "expense" },
  { name: "Entertainment", icon: "other", color: "#d4d8df", type: "expense" },
  { name: "Other", icon: "other", color: "#94a3b8", type: "expense" },
  { name: "Income", icon: "work", color: "#7c9c84", type: "income" },
  { name: "Freelance", icon: "work", color: "#8ea7d5", type: "income" },
  { name: "Investment", icon: "work", color: "#e6b77c", type: "income" },
  { name: "Gift", icon: "shop", color: "#c5a3d6", type: "income" },
];

const ICON_MAP: Record<string, TransactionIcon> = {
  "Food & Dining": "food",
  Shopping: "shop",
  Transport: "car",
  Bills: "home",
  Health: "health",
  Income: "work",
  Freelance: "work",
};

const COLOR_MAP: Record<string, string> = {
  "Food & Dining": "#e9f3ec",
  Shopping: "#fff2e5",
  Transport: "#edf1fb",
  Bills: "#f1eafa",
  Health: "#fdeaea",
  Income: "#e8f1ff",
  Freelance: "#e8f1ff",
};

type State = {
  transactions: Transaction[];
  page: NavPage;
  monthOffset: number; // 0 = this month, -1 = last month
  search: string;
  isLoading: boolean;
  isSaving: boolean;
};

type Action =
  | { type: "SET_TRANSACTIONS"; transactions: Transaction[] }
  | { type: "ADD_TX"; tx: Transaction }
  | { type: "DELETE_TX"; id: string }
  | { type: "SET_PAGE"; page: NavPage }
  | { type: "SET_MONTH_OFFSET"; offset: number }
  | { type: "SET_SEARCH"; q: string }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "SET_SAVING"; saving: boolean };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "SET_TRANSACTIONS": return { ...s, transactions: a.transactions, isLoading: false };
    case "ADD_TX":    return { ...s, transactions: [a.tx, ...s.transactions] };
    case "DELETE_TX": return { ...s, transactions: s.transactions.filter(t => t.id !== a.id) };
    case "SET_PAGE":  return { ...s, page: a.page };
    case "SET_MONTH_OFFSET": return { ...s, monthOffset: a.offset };
    case "SET_SEARCH": return { ...s, search: a.q };
    case "SET_LOADING": return { ...s, isLoading: a.loading };
    case "SET_SAVING": return { ...s, isSaving: a.saving };
    default: return s;
  }
}

type Ctx = {
  state: State;
  dispatch: React.Dispatch<Action>;
  addTransaction: (data: Omit<Transaction, "id">) => Promise<{ success: boolean; error?: string }>;
  deleteTransaction: (id: string) => Promise<{ success: boolean; error?: string }>;
  refreshData: () => Promise<void>;
  txForMonth: Transaction[];
  income: number;
  expenses: number;
  balance: number;
  savingsRate: number;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [state, dispatch] = React.useReducer(reducer, {
    transactions: [],
    page: "overview",
    monthOffset: 0,
    search: "",
    isLoading: true,
    isSaving: false,
  });

  const [categoryMap, setCategoryMap] = useState<Map<string, { id: string; name: string }>>(new Map());

  // Load categories and transactions strictly for the authenticated user
  const refreshData = useCallback(async () => {
    if (!supabase || !user) {
      dispatch({ type: "SET_TRANSACTIONS", transactions: [] });
      dispatch({ type: "SET_LOADING", loading: false });
      return;
    }

    try {
      dispatch({ type: "SET_LOADING", loading: true });

      // Fetch user's categories
      const { data: catData, error: catError } = await supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id);

      let currentCategories: CategoryRecord[] = (catData as CategoryRecord[]) || [];

      // Auto-populate default categories for the new user if they have none
      if (!catError && currentCategories.length === 0) {
        const { data: insertedCats } = await supabase
          .from("categories")
          .insert(DEFAULT_CATEGORIES.map(c => ({ ...c, user_id: user.id })))
          .select();
        if (insertedCats) {
          currentCategories = insertedCats as CategoryRecord[];
        }
      }

      const catLookup = new Map<string, { id: string; name: string }>();
      const catById = new Map<string, CategoryRecord>();
      currentCategories.forEach((c) => {
        catLookup.set(c.name.toLowerCase(), { id: c.id, name: c.name });
        catById.set(c.id, c);
      });
      setCategoryMap(catLookup);

      // Fetch transactions strictly belonging to the logged-in user
      const { data: txData, error: txError } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (txError) {
        console.error("Error fetching transactions:", txError);
      } else if (txData) {
        const mapped: Transaction[] = (txData as TransactionRecord[]).map((t) => {
          const cat = t.category_id ? catById.get(t.category_id) : null;
          const catName = cat ? cat.name : "Other";
          const icon = (cat?.icon || ICON_MAP[catName] || "other") as TransactionIcon;
          const color = cat?.color || COLOR_MAP[catName] || "#edf1fb";

          return {
            id: t.id,
            title: t.title,
            category: catName,
            categoryId: t.category_id,
            amount: Number(t.amount),
            type: t.type,
            date: t.transaction_date,
            icon,
            color,
            notes: t.notes ?? undefined,
          };
        });

        dispatch({ type: "SET_TRANSACTIONS", transactions: mapped });
      }
    } catch (err) {
      console.error("Error loading data from Supabase:", err);
    } finally {
      dispatch({ type: "SET_LOADING", loading: false });
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Add transaction to Supabase strictly tied to user.id
  const addTransaction = async (data: Omit<Transaction, "id">) => {
    if (!supabase || !user) {
      return { success: false, error: "Must be signed in to add transactions." };
    }

    dispatch({ type: "SET_SAVING", saving: true });

    let categoryId = data.categoryId;

    try {
      if (!categoryId) {
        const match = categoryMap.get(data.category.toLowerCase());
        if (match) {
          categoryId = match.id;
        } else {
          const { data: newCat } = await supabase
            .from("categories")
            .insert({
              name: data.category,
              type: data.type,
              icon: data.icon,
              color: data.color,
              user_id: user.id,
            })
            .select()
            .single();

          if (newCat) {
            categoryId = newCat.id;
            categoryMap.set(data.category.toLowerCase(), { id: newCat.id, name: newCat.name });
          }
        }
      }

      const { data: inserted, error } = await supabase
        .from("transactions")
        .insert({
          title: data.title,
          amount: data.amount,
          type: data.type,
          category_id: categoryId || null,
          transaction_date: data.date,
          notes: data.notes || null,
          user_id: user.id,
        })
        .select()
        .single();

      dispatch({ type: "SET_SAVING", saving: false });

      if (error) {
        console.error("Supabase insert error:", error);
        return { success: false, error: error.message };
      }

      const newTx: Transaction = {
        id: inserted.id,
        title: inserted.title,
        amount: Number(inserted.amount),
        type: inserted.type,
        category: data.category,
        categoryId: inserted.category_id,
        date: inserted.transaction_date,
        icon: data.icon,
        color: data.color,
        notes: inserted.notes ?? undefined,
      };

      dispatch({ type: "ADD_TX", tx: newTx });
      return { success: true };
    } catch (err: unknown) {
      dispatch({ type: "SET_SAVING", saving: false });
      return { success: false, error: err instanceof Error ? err.message : "Failed to add transaction" };
    }
  };

  const deleteTransaction = async (id: string) => {
    dispatch({ type: "DELETE_TX", id });

    if (supabase) {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) {
        console.error("Supabase delete error:", error);
        refreshData();
        return { success: false, error: error.message };
      }
    }
    return { success: true };
  };

  const { txForMonth, income, expenses } = useMemo(() => {
    const mk = (() => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() + state.monthOffset);
      return d.toISOString().slice(0, 7);
    })();
    const filtered = state.transactions.filter(t => t.date && t.date.startsWith(mk));
    const income = filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expenses = filtered.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { txForMonth: filtered, income, expenses };
  }, [state.transactions, state.monthOffset]);

  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;

  return (
    <AppCtx.Provider
      value={{
        state,
        dispatch,
        addTransaction,
        deleteTransaction,
        refreshData,
        txForMonth,
        income,
        expenses,
        balance,
        savingsRate,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
