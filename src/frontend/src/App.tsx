import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import {
  Banknote,
  ChevronRight,
  CreditCard,
  Plus,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

interface Transaction {
  id: string;
  amount: number;
  category: string;
  wallet: "cash" | "online";
  timestamp: number;
}

const STORAGE_KEY = "money_tracker_transactions";

function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Transaction[]) : [];
  } catch {
    return [];
  }
}

function saveTransactions(txns: Transaction[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(txns));
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function App() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(loadTransactions);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [wallet, setWallet] = useState<"cash" | "online">("cash");
  const [cashStart, setCashStart] = useState("");
  const [onlineStart, setOnlineStart] = useState("");
  const [showSetup, setShowSetup] = useState(
    () => loadTransactions().length === 0,
  );

  const cashBalance = transactions
    .filter((t) => t.wallet === "cash")
    .reduce((sum, t) => sum + t.amount, 0);

  const onlineBalance = transactions
    .filter((t) => t.wallet === "online")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = cashBalance + onlineBalance;
  const hasTransactions = transactions.length > 0;

  const updateTransactions = useCallback((txns: Transaction[]) => {
    setTransactions(txns);
    saveTransactions(txns);
  }, []);

  const handleSetup = () => {
    const cash = Number.parseFloat(cashStart);
    const online = Number.parseFloat(onlineStart);
    if (Number.isNaN(cash) && Number.isNaN(online)) {
      toast.error("Please enter at least one starting balance.");
      return;
    }
    const newTxns: Transaction[] = [];
    if (!Number.isNaN(cash) && cashStart.trim() !== "") {
      newTxns.push({
        id: crypto.randomUUID(),
        amount: cash,
        category: "Starting Balance",
        wallet: "cash",
        timestamp: Date.now(),
      });
    }
    if (!Number.isNaN(online) && onlineStart.trim() !== "") {
      newTxns.push({
        id: crypto.randomUUID(),
        amount: online,
        category: "Starting Balance",
        wallet: "online",
        timestamp: Date.now() + 1,
      });
    }
    if (newTxns.length > 0) {
      updateTransactions([...transactions, ...newTxns]);
      setCashStart("");
      setOnlineStart("");
      setShowSetup(false);
      toast.success("Starting balances set!");
    }
  };

  const handleAddTransaction = () => {
    const parsed = Number.parseFloat(amount);
    if (Number.isNaN(parsed) || amount.trim() === "") {
      toast.error("Please enter a valid amount.");
      return;
    }
    if (!category.trim()) {
      toast.error("Please enter a category or reason.");
      return;
    }
    const newTxn: Transaction = {
      id: crypto.randomUUID(),
      amount: parsed,
      category: category.trim(),
      wallet,
      timestamp: Date.now(),
    };
    updateTransactions([newTxn, ...transactions]);
    setAmount("");
    setCategory("");
    toast.success(`Added to ${wallet === "cash" ? "Cash" : "Online"} wallet.`);
  };

  const handleDelete = (id: string) => {
    updateTransactions(transactions.filter((t) => t.id !== id));
    toast.success("Transaction deleted.");
  };

  const handleClearAll = () => {
    if (confirm("Clear all transactions? This cannot be undone.")) {
      updateTransactions([]);
      setShowSetup(true);
      toast.success("All data cleared.");
    }
  };

  const sorted = [...transactions].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Wallet className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground tracking-tight">
              FinTrack
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline font-medium">Money Tracker</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 space-y-5">
        {/* Setup Section */}
        <AnimatePresence>
          {showSetup && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <Card
                className="border-2 border-primary/25 shadow-card"
                data-ocid="setup.card"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                        1
                      </span>
                      Set Starting Balances
                    </CardTitle>
                    {hasTransactions && (
                      <button
                        type="button"
                        onClick={() => setShowSetup(false)}
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter your current amounts to begin tracking.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="cash-start"
                        className="text-sm font-semibold flex items-center gap-1.5"
                      >
                        <Banknote className="w-4 h-4 text-primary" /> Cash
                        Balance
                      </Label>
                      <Input
                        id="cash-start"
                        type="number"
                        placeholder="e.g. 1500"
                        value={cashStart}
                        onChange={(e) => setCashStart(e.target.value)}
                        className="h-11 text-base"
                        data-ocid="setup.input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="online-start"
                        className="text-sm font-semibold flex items-center gap-1.5"
                      >
                        <CreditCard className="w-4 h-4 text-primary" /> Online
                        Balance
                      </Label>
                      <Input
                        id="online-start"
                        type="number"
                        placeholder="e.g. 2000"
                        value={onlineStart}
                        onChange={(e) => setOnlineStart(e.target.value)}
                        className="h-11 text-base"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleSetup}
                    className="w-full h-11 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
                    data-ocid="setup.submit_button"
                  >
                    Start Tracking <ChevronRight className="ml-1 w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Total Balance */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.3 }}
        >
          <Card
            className="bg-primary text-primary-foreground shadow-card"
            data-ocid="total.card"
          >
            <CardContent className="pt-6 pb-5 text-center">
              <p className="text-xs font-semibold text-primary-foreground/70 uppercase tracking-widest mb-1">
                Total Balance
              </p>
              <p className="text-4xl sm:text-5xl font-bold tracking-tight">
                {formatCurrency(totalBalance)}
              </p>
              <p className="text-xs text-primary-foreground/60 mt-2">
                {transactions.length} transaction
                {transactions.length !== 1 ? "s" : ""} recorded
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Wallet Cards */}
        <motion.div
          className="grid grid-cols-2 gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          <Card className="shadow-card" data-ocid="cash.card">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Banknote className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-semibold text-muted-foreground">
                  Cash
                </span>
              </div>
              <p
                className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                  cashBalance >= 0 ? "text-success" : "text-destructive"
                }`}
              >
                {cashBalance >= 0 ? "+" : ""}
                {formatCurrency(cashBalance)}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card" data-ocid="online.card">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-semibold text-muted-foreground">
                  Online
                </span>
              </div>
              <p
                className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                  onlineBalance >= 0 ? "text-success" : "text-destructive"
                }`}
              >
                {onlineBalance >= 0 ? "+" : ""}
                {formatCurrency(onlineBalance)}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Add Transaction + History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
          >
            <Card className="shadow-card h-full" data-ocid="transaction.card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-primary" />
                  Add Transaction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="amount" className="text-sm font-semibold">
                    Amount
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="e.g. 500 or -300"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAddTransaction()
                    }
                    className="h-12 text-base"
                    data-ocid="transaction.input"
                  />
                  <p className="text-xs text-muted-foreground">
                    Positive = income · Negative = expense
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="category" className="text-sm font-semibold">
                    Category / Reason
                  </Label>
                  <Input
                    id="category"
                    type="text"
                    placeholder="e.g. Food, Salary, Day 1"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAddTransaction()
                    }
                    className="h-12 text-base"
                    data-ocid="transaction.textarea"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">Wallet Type</Label>
                  <div
                    className="flex rounded-lg border border-border overflow-hidden"
                    data-ocid="transaction.toggle"
                  >
                    <button
                      type="button"
                      onClick={() => setWallet("cash")}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors ${
                        wallet === "cash"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Banknote className="w-4 h-4" /> Cash
                    </button>
                    <button
                      type="button"
                      onClick={() => setWallet("online")}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors border-l border-border ${
                        wallet === "online"
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <CreditCard className="w-4 h-4" /> Online
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleAddTransaction}
                  className="w-full h-12 text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
                  data-ocid="transaction.submit_button"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Transaction
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <Card className="shadow-card h-full" data-ocid="history.card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  Transaction History
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-[420px] overflow-y-auto">
                  {sorted.length === 0 ? (
                    <div
                      className="px-6 py-10 text-center"
                      data-ocid="history.empty_state"
                    >
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                        <Wallet className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">
                        No transactions yet
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        Add your first transaction above
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      <AnimatePresence initial={false}>
                        {sorted.map((txn, index) => (
                          <motion.li
                            key={txn.id}
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            transition={{ duration: 0.18 }}
                            className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/40 transition-colors"
                            data-ocid={`history.item.${index + 1}`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <p className="text-sm font-semibold text-foreground truncate">
                                  {txn.category}
                                </p>
                                <Badge
                                  variant="secondary"
                                  className={`text-xs px-1.5 py-0 font-medium shrink-0 ${
                                    txn.wallet === "cash"
                                      ? "bg-primary/10 text-primary hover:bg-primary/10"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {txn.wallet === "cash" ? "Cash" : "Online"}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(txn.timestamp)}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 ml-3 shrink-0">
                              <span
                                className={`text-sm font-bold ${
                                  txn.amount >= 0
                                    ? "text-success"
                                    : "text-destructive"
                                }`}
                              >
                                {txn.amount >= 0 ? "+" : ""}
                                {formatCurrency(txn.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDelete(txn.id)}
                                className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                aria-label="Delete transaction"
                                data-ocid={`history.delete_button.${index + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Footer controls */}
        {hasTransactions && (
          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => setShowSetup((s) => !s)}
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              {showSetup ? "Hide setup" : "Add starting balance"}
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              data-ocid="reset.delete_button"
            >
              Clear all data
            </button>
          </div>
        )}
      </main>

      <footer className="mt-8" style={{ background: "oklch(0.2 0.01 260)" }}>
        <div className="max-w-4xl mx-auto px-4 py-5">
          <Separator
            className="mb-4"
            style={{ background: "oklch(0.3 0.01 260)" }}
          />
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
            style={{ color: "oklch(0.7 0.01 260)" }}
          >
            <div className="flex gap-4">
              {["About", "Terms", "Privacy", "Contact", "Support"].map(
                (link) => (
                  <span
                    key={link}
                    className="cursor-pointer hover:text-white transition-colors"
                  >
                    {link}
                  </span>
                ),
              )}
            </div>
            <p>
              &copy; {new Date().getFullYear()}. Built with &hearts; using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors underline underline-offset-2"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
