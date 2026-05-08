"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  Calendar,
  FileText,
  ArrowUpRight,
  Wallet,
  Banknote,
  Plus,
  Trash2,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const initialPayments = [
  {
    id: 1,
    type: "Rent",
    property: "Modern Apartment in DHA Phase 5",
    amount: 85000,
    dueDate: "Apr 15, 2026",
    status: "pending",
    invoiceId: "INV-2026-001",
  },
  {
    id: 2,
    type: "Utilities",
    property: "Modern Apartment in DHA Phase 5",
    amount: 5200,
    dueDate: "Apr 20, 2026",
    status: "pending",
    invoiceId: "INV-2026-002",
  },
  {
    id: 3,
    type: "Rent",
    property: "Modern Apartment in DHA Phase 5",
    amount: 85000,
    dueDate: "Mar 15, 2026",
    status: "paid",
    paidDate: "Mar 14, 2026",
    invoiceId: "INV-2026-003",
  },
  {
    id: 4,
    type: "Security Deposit",
    property: "Modern Apartment in DHA Phase 5",
    amount: 170000,
    dueDate: "Feb 01, 2026",
    status: "paid",
    paidDate: "Feb 01, 2026",
    invoiceId: "INV-2026-004",
  },
];

const paymentMethodOptions = [
  { id: "card", icon: CreditCard, label: "Credit/Debit Card", description: "Visa, Mastercard, etc." },
  { id: "bank", icon: Building2, label: "Bank Transfer", description: "Direct bank transfer" },
  { id: "wallet", icon: Wallet, label: "Digital Wallet", description: "JazzCash, Easypaisa" },
  { id: "cash", icon: Banknote, label: "Cash Payment", description: "Pay at branch" },
];

interface SavedPaymentMethod {
  id: string;
  type: "card" | "jazzcash" | "easypaisa" | "bank";
  name: string;
  last4?: string;
  expiry?: string;
  phone?: string;
  accountNumber?: string;
  isDefault: boolean;
}

export default function PaymentsPage() {
  const { t, isRtl } = useI18n();
  const [payments, setPayments] = useState(initialPayments);
  const [savedMethods, setSavedMethods] = useState<SavedPaymentMethod[]>([
    { id: "card-1", type: "card", name: "Visa ending in 4242", last4: "4242", expiry: "12/25", isDefault: true },
    { id: "card-2", type: "card", name: "Mastercard ending in 8888", last4: "8888", expiry: "03/26", isDefault: false },
    { id: "jazz-1", type: "jazzcash", name: "JazzCash", phone: "0300-1234567", isDefault: false },
  ]);
  const [selectedPayment, setSelectedPayment] = useState<typeof payments[0] | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<typeof payments[0] | null>(null);
  
  // Add Payment Method States
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [addMethodType, setAddMethodType] = useState<"card" | "jazzcash" | "easypaisa" | "bank" | null>(null);
  const [newCardData, setNewCardData] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [newWalletData, setNewWalletData] = useState({ phone: "" });
  const [newBankData, setNewBankData] = useState({ accountNumber: "", bankName: "" });
  
  // Delete Confirmation
  const [deleteMethodId, setDeleteMethodId] = useState<string | null>(null);

  const handlePay = () => {
    if (!paymentMethod) return;
    
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      // Update payment status
      if (selectedPayment) {
        setPayments(prev => prev.map(p => 
          p.id === selectedPayment.id 
            ? { ...p, status: "paid", paidDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) }
            : p
        ));
      }
      toast.success("Payment successful!");
    }, 2000);
  };

  const handleAddPaymentMethod = () => {
    if (addMethodType === "card") {
      if (!newCardData.number || !newCardData.expiry || !newCardData.cvc || !newCardData.name) {
        toast.error("Please fill in all card details");
        return;
      }
      const last4 = newCardData.number.slice(-4);
      const newMethod: SavedPaymentMethod = {
        id: `card-${Date.now()}`,
        type: "card",
        name: `Card ending in ${last4}`,
        last4,
        expiry: newCardData.expiry,
        isDefault: savedMethods.length === 0,
      };
      setSavedMethods(prev => [...prev, newMethod]);
      toast.success("Card added successfully!");
    } else if (addMethodType === "jazzcash" || addMethodType === "easypaisa") {
      if (!newWalletData.phone) {
        toast.error("Please enter phone number");
        return;
      }
      const newMethod: SavedPaymentMethod = {
        id: `${addMethodType}-${Date.now()}`,
        type: addMethodType,
        name: addMethodType === "jazzcash" ? "JazzCash" : "Easypaisa",
        phone: newWalletData.phone,
        isDefault: savedMethods.length === 0,
      };
      setSavedMethods(prev => [...prev, newMethod]);
      toast.success(`${addMethodType === "jazzcash" ? "JazzCash" : "Easypaisa"} added successfully!`);
    } else if (addMethodType === "bank") {
      if (!newBankData.accountNumber || !newBankData.bankName) {
        toast.error("Please fill in all bank details");
        return;
      }
      const newMethod: SavedPaymentMethod = {
        id: `bank-${Date.now()}`,
        type: "bank",
        name: `${newBankData.bankName} - ${newBankData.accountNumber.slice(-4)}`,
        accountNumber: newBankData.accountNumber,
        isDefault: savedMethods.length === 0,
      };
      setSavedMethods(prev => [...prev, newMethod]);
      toast.success("Bank account added successfully!");
    }
    
    // Reset and close
    setShowAddMethod(false);
    setAddMethodType(null);
    setNewCardData({ number: "", expiry: "", cvc: "", name: "" });
    setNewWalletData({ phone: "" });
    setNewBankData({ accountNumber: "", bankName: "" });
  };

  const handleDeleteMethod = () => {
    if (!deleteMethodId) return;
    
    const methodToDelete = savedMethods.find(m => m.id === deleteMethodId);
    setSavedMethods(prev => {
      const filtered = prev.filter(m => m.id !== deleteMethodId);
      // If we deleted the default, make the first remaining one default
      if (methodToDelete?.isDefault && filtered.length > 0) {
        filtered[0].isDefault = true;
      }
      return filtered;
    });
    toast.success("Payment method removed");
    setDeleteMethodId(null);
  };

  const setDefaultMethod = (id: string) => {
    setSavedMethods(prev => prev.map(m => ({
      ...m,
      isDefault: m.id === id
    })));
    toast.success("Default payment method updated");
  };

  const totalDue = payments
    .filter((p) => p.status === "pending")
    .reduce((acc, p) => acc + p.amount, 0);

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((acc, p) => acc + p.amount, 0);

  const defaultMethod = savedMethods.find(m => m.isDefault);

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className={cn(
          "text-2xl md:text-3xl font-bold text-foreground",
          isRtl && "font-urdu text-right"
        )}>
          Payments
        </h1>
        <p className="text-muted-foreground">
          Manage your rent payments and view transaction history
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due This Month</p>
                <p className="text-2xl font-bold text-foreground">
                  Rs {totalDue.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold text-foreground">
                  Rs {totalPaid.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Method</p>
                <p className="text-lg font-bold text-foreground">
                  {defaultMethod ? (defaultMethod.last4 ? `**** ${defaultMethod.last4}` : defaultMethod.phone) : "None"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Saved Payment Methods */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Saved Payment Methods
          </CardTitle>
          <Button onClick={() => setShowAddMethod(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Method
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {savedMethods.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No payment methods saved. Add one to get started.
            </div>
          ) : (
            savedMethods.map((method) => (
              <motion.div
                key={method.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    {method.type === "card" ? (
                      <CreditCard className="h-6 w-6 text-primary" />
                    ) : method.type === "bank" ? (
                      <Building2 className="h-6 w-6 text-primary" />
                    ) : (
                      <Smartphone className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{method.name}</p>
                      {method.isDefault && (
                        <Badge className="bg-primary/10 text-primary text-xs">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {method.type === "card" && `Expires ${method.expiry}`}
                      {(method.type === "jazzcash" || method.type === "easypaisa") && method.phone}
                      {method.type === "bank" && `Account ending in ${method.accountNumber?.slice(-4)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!method.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDefaultMethod(method.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteMethodId(method.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Pending Payments */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-warning" />
            Pending Payments
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {payments
            .filter((p) => p.status === "pending")
            .map((payment) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted/30 rounded-xl gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-warning" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{payment.type}</p>
                    <p className="text-sm text-muted-foreground">{payment.property}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Due: {payment.dueDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xl font-bold text-foreground">
                      Rs {payment.amount.toLocaleString()}
                    </p>
                    <Badge variant="outline" className="text-warning border-warning">
                      Pending
                    </Badge>
                  </div>
                  <Button onClick={() => setSelectedPayment(payment)}>
                    Pay Now
                  </Button>
                </div>
              </motion.div>
            ))}
          {payments.filter((p) => p.status === "pending").length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No pending payments. You&apos;re all caught up!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Payment History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {payments
            .filter((p) => p.status === "paid")
            .map((payment) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted/30 rounded-xl gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{payment.type}</p>
                    <p className="text-sm text-muted-foreground">{payment.property}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Paid: {payment.paidDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xl font-bold text-foreground">
                      Rs {payment.amount.toLocaleString()}
                    </p>
                    <Badge className="bg-success/10 text-success">
                      Paid
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    onClick={() => {
                      setSelectedInvoice(payment);
                      setShowInvoice(true);
                    }}
                  >
                    <Download className="h-4 w-4" />
                    Invoice
                  </Button>
                </div>
              </motion.div>
            ))}
        </CardContent>
      </Card>

      {/* Add Payment Method Dialog */}
      <Dialog open={showAddMethod} onOpenChange={setShowAddMethod}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Payment Method</DialogTitle>
          </DialogHeader>
          
          {!addMethodType ? (
            <div className="space-y-3 py-4">
              <p className="text-sm text-muted-foreground">Select payment method type:</p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-auto flex-col gap-2 p-4"
                  onClick={() => setAddMethodType("card")}
                >
                  <CreditCard className="h-6 w-6" />
                  <span>Credit/Debit Card</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto flex-col gap-2 p-4"
                  onClick={() => setAddMethodType("jazzcash")}
                >
                  <Smartphone className="h-6 w-6" />
                  <span>JazzCash</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto flex-col gap-2 p-4"
                  onClick={() => setAddMethodType("easypaisa")}
                >
                  <Smartphone className="h-6 w-6" />
                  <span>Easypaisa</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto flex-col gap-2 p-4"
                  onClick={() => setAddMethodType("bank")}
                >
                  <Building2 className="h-6 w-6" />
                  <span>Bank Account</span>
                </Button>
              </div>
            </div>
          ) : addMethodType === "card" ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="cardName">Cardholder Name</Label>
                <Input
                  id="cardName"
                  placeholder="John Doe"
                  value={newCardData.name}
                  onChange={(e) => setNewCardData({ ...newCardData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="4242 4242 4242 4242"
                  value={newCardData.number}
                  onChange={(e) => setNewCardData({ ...newCardData, number: e.target.value.replace(/\s/g, "") })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={newCardData.expiry}
                    onChange={(e) => setNewCardData({ ...newCardData, expiry: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvc">CVC</Label>
                  <Input
                    id="cvc"
                    placeholder="123"
                    value={newCardData.cvc}
                    onChange={(e) => setNewCardData({ ...newCardData, cvc: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setAddMethodType(null)}>Back</Button>
                <Button onClick={handleAddPaymentMethod}>Add Card</Button>
              </DialogFooter>
            </div>
          ) : addMethodType === "jazzcash" || addMethodType === "easypaisa" ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="03XX-XXXXXXX"
                  value={newWalletData.phone}
                  onChange={(e) => setNewWalletData({ phone: e.target.value })}
                />
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setAddMethodType(null)}>Back</Button>
                <Button onClick={handleAddPaymentMethod}>
                  Add {addMethodType === "jazzcash" ? "JazzCash" : "Easypaisa"}
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  placeholder="HBL, MCB, UBL, etc."
                  value={newBankData.bankName}
                  onChange={(e) => setNewBankData({ ...newBankData, bankName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number"
                  value={newBankData.accountNumber}
                  onChange={(e) => setNewBankData({ ...newBankData, accountNumber: e.target.value })}
                />
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setAddMethodType(null)}>Back</Button>
                <Button onClick={handleAddPaymentMethod}>Add Bank Account</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteMethodId} onOpenChange={() => setDeleteMethodId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Payment Method</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this payment method? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMethod} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Payment Modal */}
      <Dialog open={!!selectedPayment} onOpenChange={() => {
        setSelectedPayment(null);
        setPaymentMethod(null);
        setPaymentSuccess(false);
      }}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {paymentSuccess ? "Payment Successful!" : "Make Payment"}
            </DialogTitle>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {paymentSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-8 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.5 }}
                  className="w-20 h-20 rounded-full bg-success flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle2 className="h-10 w-10 text-success-foreground" />
                </motion.div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Payment Successful!
                </h3>
                <p className="text-muted-foreground mb-4">
                  Rs {selectedPayment?.amount.toLocaleString()} has been paid
                </p>
                <Button onClick={() => {
                  setSelectedPayment(null);
                  setPaymentMethod(null);
                  setPaymentSuccess(false);
                }}>
                  Done
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Payment Summary */}
                <div className="p-4 bg-muted/30 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">{selectedPayment?.type}</span>
                    <span className="font-bold text-foreground">
                      Rs {selectedPayment?.amount.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedPayment?.property}
                  </p>
                </div>

                {/* Payment Methods */}
                <div className="space-y-3">
                  <p className="font-medium text-foreground">Select Payment Method</p>
                  {paymentMethodOptions.map((method) => {
                    const Icon = method.icon;
                    return (
                      <motion.button
                        key={method.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setPaymentMethod(method.id)}
                        className={cn(
                          "w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-colors text-left",
                          paymentMethod === method.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{method.label}</p>
                          <p className="text-sm text-muted-foreground">{method.description}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <Button
                  className="w-full h-12"
                  disabled={!paymentMethod || isProcessing}
                  onClick={handlePay}
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <>
                      Pay Rs {selectedPayment?.amount.toLocaleString()}
                      <ArrowUpRight className="h-5 w-5 ml-2" />
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Invoice Modal */}
      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invoice</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-6 bg-muted/30 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Invoice ID</span>
                <span className="font-mono text-foreground">{selectedInvoice?.invoiceId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Type</span>
                <span className="text-foreground">{selectedInvoice?.type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Property</span>
                <span className="text-foreground text-right text-sm max-w-[200px]">
                  {selectedInvoice?.property}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Date Paid</span>
                <span className="text-foreground">{selectedInvoice?.paidDate}</span>
              </div>
              <div className="border-t border-border pt-4 flex items-center justify-between">
                <span className="font-medium text-foreground">Total Amount</span>
                <span className="text-xl font-bold text-primary">
                  Rs {selectedInvoice?.amount.toLocaleString()}
                </span>
              </div>
            </div>
            <Button className="w-full gap-2" onClick={() => toast.success("Invoice downloaded!")}>
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
