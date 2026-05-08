"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme/context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  CreditCard,
  Camera,
  Check,
  Lock,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  AlertTriangle,
  Crown,
  Zap,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface PaymentMethod {
  id: string;
  type: "visa" | "mastercard" | "jazzcash" | "easypaisa";
  last4?: string;
  phone?: string;
  expiry?: string;
  isDefault: boolean;
}

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") || "profile";
  const { language, setLanguage, isRtl } = useI18n();
  const { theme, setTheme } = useTheme();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  
  // Payment methods state
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    { id: "1", type: "visa", last4: "4532", expiry: "12/27", isDefault: true },
  ]);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<PaymentMethod | null>(null);
  const [newPayment, setNewPayment] = useState({
    type: "visa" as "visa" | "mastercard" | "jazzcash" | "easypaisa",
    cardNumber: "",
    expiry: "",
    cvc: "",
    phone: "",
  });

  // Delete account state
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Subscription state
  const [currentPlan, setCurrentPlan] = useState<"free" | "premium">("free");
  const subscriptionPlans = [
    {
      id: "free",
      name: "Free",
      price: "PKR 0",
      period: "",
      description: "Basic features for getting started",
      features: ["Search unlimited properties", "Save 5 favorites", "View property details"],
      current: currentPlan === "free",
    },
    {
      id: "premium",
      name: "Premium",
      price: "PKR 499",
      period: "/month",
      description: "Full access to all features",
      features: ["Unlimited favorites", "Contact landlords directly", "Schedule viewings", "AI rent predictions", "Priority support"],
      current: currentPlan === "premium",
      highlighted: true,
    },
  ];

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    marketing: false,
    propertyUpdates: true,
    paymentReminders: true,
  });

  const themes = [
    { id: "light", label: "Light", color: "bg-white border-2 border-border" },
    { id: "dark", label: "Dark", color: "bg-zinc-900" },
    { id: "realestate", label: "Real Estate", color: "bg-amber-50" },
    { id: "midnight", label: "Midnight", color: "bg-slate-900" },
  ] as const;

  const handleAddPayment = () => {
    if (newPayment.type === "jazzcash" || newPayment.type === "easypaisa") {
      if (!newPayment.phone || newPayment.phone.length < 11) {
        toast.error("Please enter a valid phone number");
        return;
      }
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: newPayment.type,
        phone: newPayment.phone,
        isDefault: paymentMethods.length === 0,
      };
      setPaymentMethods(prev => [...prev, newMethod]);
    } else {
      if (!newPayment.cardNumber || newPayment.cardNumber.length < 16) {
        toast.error("Please enter a valid card number");
        return;
      }
      if (!newPayment.expiry) {
        toast.error("Please enter expiry date");
        return;
      }
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: newPayment.type,
        last4: newPayment.cardNumber.slice(-4),
        expiry: newPayment.expiry,
        isDefault: paymentMethods.length === 0,
      };
      setPaymentMethods(prev => [...prev, newMethod]);
    }
    
    setNewPayment({ type: "visa", cardNumber: "", expiry: "", cvc: "", phone: "" });
    setShowAddPayment(false);
    toast.success("Payment method added successfully");
  };

  const handleRemovePayment = (method: PaymentMethod) => {
    if (method.isDefault && paymentMethods.length > 1) {
      // Set another method as default
      const remaining = paymentMethods.filter(m => m.id !== method.id);
      remaining[0].isDefault = true;
      setPaymentMethods(remaining);
    } else {
      setPaymentMethods(prev => prev.filter(m => m.id !== method.id));
    }
    setPaymentToDelete(null);
    toast.success("Payment method removed");
  };

  const handleSetDefault = (methodId: string) => {
    setPaymentMethods(prev => prev.map(m => ({
      ...m,
      isDefault: m.id === methodId,
    })));
    toast.success("Default payment method updated");
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }
    toast.success("Account deletion request submitted. You will receive a confirmation email.");
    setShowDeleteAccount(false);
    setDeleteConfirmText("");
  };

  const getPaymentIcon = (type: string) => {
    switch (type) {
      case "visa":
        return <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded flex items-center justify-center text-white text-xs font-bold">VISA</div>;
      case "mastercard":
        return <div className="w-12 h-8 bg-gradient-to-r from-red-500 to-yellow-500 rounded flex items-center justify-center text-white text-xs font-bold">MC</div>;
      case "jazzcash":
        return <div className="w-12 h-8 bg-gradient-to-r from-red-600 to-red-700 rounded flex items-center justify-center text-white text-xs font-bold">Jazz</div>;
      case "easypaisa":
        return <div className="w-12 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded flex items-center justify-center text-white text-xs font-bold">EP</div>;
      default:
        return <CreditCard className="h-8 w-8" />;
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className={cn(
          "text-2xl md:text-3xl font-bold text-foreground",
          isRtl && "font-urdu text-right"
        )}>
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <Tabs defaultValue={defaultTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 h-auto gap-2 bg-transparent p-0">
          {[
            { value: "profile", icon: User, label: "Profile" },
            { value: "subscription", icon: Crown, label: "Subscription" },
            { value: "notifications", icon: Bell, label: "Notifications" },
            { value: "security", icon: Shield, label: "Security" },
            { value: "appearance", icon: Palette, label: "Appearance" },
            { value: "billing", icon: CreditCard, label: "Billing" },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2 rounded-lg border border-border data-[state=active]:border-primary"
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>
                <div>
                  <h3 className="font-semibold">Profile Photo</h3>
                  <p className="text-sm text-muted-foreground">
                    JPG, PNG or GIF. Max 2MB.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" defaultValue="John" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" defaultValue="Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="john@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" defaultValue="+92 300 1234567" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="cnic">CNIC Number</Label>
                  <Input id="cnic" defaultValue="35201-1234567-1" disabled />
                  <p className="text-xs text-muted-foreground">
                    CNIC cannot be changed. Contact support if needed.
                  </p>
                </div>
              </div>

              <Button onClick={() => toast.success("Profile updated successfully")}>
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subscription Tab */}
        <TabsContent value="subscription" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Your Subscription
              </CardTitle>
              <CardDescription>Manage your subscription plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Plan Banner */}
              <div className={cn(
                "p-4 rounded-xl border",
                currentPlan === "premium" 
                  ? "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30" 
                  : "bg-muted/50"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {currentPlan === "premium" ? (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                        <Crown className="h-5 w-5 text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">
                        {currentPlan === "premium" ? "Premium Plan" : "Free Plan"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {currentPlan === "premium" 
                          ? "You have access to all features" 
                          : "Upgrade to unlock all features"}
                      </p>
                    </div>
                  </div>
                  {currentPlan === "premium" && (
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-600 text-sm font-medium rounded-full">
                      Active
                    </span>
                  )}
                </div>
              </div>

              {/* Plans Grid */}
              <div className="grid md:grid-cols-2 gap-4">
                {subscriptionPlans.map((plan) => (
                  <motion.div
                    key={plan.id}
                    whileHover={{ scale: 1.02 }}
                    className={cn(
                      "relative p-5 rounded-xl border-2 transition-all cursor-pointer",
                      plan.current 
                        ? "border-primary bg-primary/5" 
                        : "border-border hover:border-primary/50",
                      plan.highlighted && !plan.current && "ring-1 ring-amber-500/30"
                    )}
                    onClick={() => {
                      if (!plan.current) {
                        setCurrentPlan(plan.id as "free" | "premium");
                        toast.success(`Switched to ${plan.name} plan`);
                      }
                    }}
                  >
                    {plan.highlighted && (
                      <span className="absolute -top-3 right-4 px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        Popular
                      </span>
                    )}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{plan.name}</h3>
                        <p className="text-sm text-muted-foreground">{plan.description}</p>
                      </div>
                      {plan.current && (
                        <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mb-4">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      {plan.period && (
                        <span className="text-muted-foreground">{plan.period}</span>
                      )}
                    </div>
                    <ul className="space-y-2">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    {!plan.current && (
                      <Button
                        className={cn(
                          "w-full mt-4",
                          plan.highlighted 
                            ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white" 
                            : ""
                        )}
                        variant={plan.highlighted ? "default" : "outline"}
                      >
                        {plan.id === "premium" ? "Upgrade Now" : "Downgrade"}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Platform Fee Info */}
              <Card className="border-amber-500/30 bg-amber-500/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                      <CreditCard className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium">5% Platform Fee</p>
                      <p className="text-sm text-muted-foreground">
                        A one-time 5% fee is charged only when you successfully rent a property. 
                        This covers agreement generation, tenant verification, and secure escrow services.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {[
                  { key: "email", icon: Mail, label: "Email Notifications", desc: "Receive updates via email" },
                  { key: "push", icon: Bell, label: "Push Notifications", desc: "Receive push notifications" },
                  { key: "sms", icon: Smartphone, label: "SMS Notifications", desc: "Receive updates via SMS" },
                  { key: "propertyUpdates", icon: Bell, label: "Property Updates", desc: "New listings matching your preferences" },
                  { key: "paymentReminders", icon: CreditCard, label: "Payment Reminders", desc: "Reminders for upcoming payments" },
                  { key: "marketing", icon: Mail, label: "Marketing Emails", desc: "News and promotional content" },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications[item.key as keyof typeof notifications]}
                      onCheckedChange={(checked) =>
                        setNotifications({ ...notifications, [item.key]: checked })
                      }
                    />
                  </div>
                ))}
              </div>

              <Button onClick={() => toast.success("Notification preferences saved")}>
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Password & Security</CardTitle>
              <CardDescription>Manage your account security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      placeholder="Enter current password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <Button onClick={() => toast.success("Password updated successfully")}>
                Update Password
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>Add an extra layer of security</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    twoFactorEnabled ? "bg-emerald-500/10" : "bg-primary/10"
                  )}>
                    <Lock className={cn(
                      "h-5 w-5",
                      twoFactorEnabled ? "text-emerald-600" : "text-primary"
                    )} />
                  </div>
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">
                      {twoFactorEnabled ? "Your account is protected with 2FA" : "Protect your account with 2FA"}
                    </p>
                  </div>
                </div>
                <Switch 
                  checked={twoFactorEnabled} 
                  onCheckedChange={(checked) => {
                    setTwoFactorEnabled(checked);
                    if (checked) {
                      toast.success("Two-Factor Authentication enabled successfully");
                    } else {
                      toast.info("Two-Factor Authentication disabled");
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Delete Account Card */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions for your account</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-destructive/5 rounded-xl border border-destructive/20">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <p className="font-medium text-destructive">Delete Account</p>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all data
                    </p>
                  </div>
                </div>
                <Button 
                  variant="destructive"
                  onClick={() => setShowDeleteAccount(true)}
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Select your preferred color scheme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {themes.map((t) => (
                  <motion.button
                    key={t.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setTheme(t.id as "light" | "dark" | "realestate" | "midnight")}
                    className={cn(
                      "relative h-24 rounded-xl transition-all",
                      t.color,
                      theme === t.id && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    )}
                  >
                    {theme === t.id && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                    <span className={cn(
                      "absolute bottom-2 left-2 text-sm font-medium",
                      t.id === "light" || t.id === "realestate" ? "text-zinc-900" : "text-white"
                    )}>
                      {t.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Language</CardTitle>
              <CardDescription>Choose your preferred language</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <Select value={language} onValueChange={(val: "en" | "ur") => setLanguage(val)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ur">اردو (Urdu)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>Manage your saved payment methods</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentMethods.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No payment methods added yet</p>
                </div>
              ) : (
                paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                  >
                    <div className="flex items-center gap-4">
                      {getPaymentIcon(method.type)}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">
                            {method.type === "jazzcash" || method.type === "easypaisa"
                              ? method.phone
                              : `**** **** **** ${method.last4}`}
                          </p>
                          {method.isDefault && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {method.expiry ? `Expires ${method.expiry}` : method.type.charAt(0).toUpperCase() + method.type.slice(1)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!method.isDefault && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSetDefault(method.id)}
                        >
                          Set Default
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setPaymentToDelete(method)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowAddPayment(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Payment Method
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Billing Address</CardTitle>
              <CardDescription>Your billing address for invoices</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input id="address" defaultValue="123 Main Street, DHA Phase 5" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" defaultValue="Lahore" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input id="postalCode" defaultValue="54000" />
                </div>
              </div>

              <Button onClick={() => toast.success("Billing address updated")}>
                Save Address
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Payment Method Dialog */}
      <Dialog open={showAddPayment} onOpenChange={setShowAddPayment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Payment Method</DialogTitle>
            <DialogDescription>
              Add a new payment method to your account
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Payment Type</Label>
              <Select
                value={newPayment.type}
                onValueChange={(val: "visa" | "mastercard" | "jazzcash" | "easypaisa") =>
                  setNewPayment({ ...newPayment, type: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="visa">Visa</SelectItem>
                  <SelectItem value="mastercard">Mastercard</SelectItem>
                  <SelectItem value="jazzcash">JazzCash</SelectItem>
                  <SelectItem value="easypaisa">Easypaisa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newPayment.type === "jazzcash" || newPayment.type === "easypaisa" ? (
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="03XX-XXXXXXX"
                  value={newPayment.phone}
                  onChange={(e) => setNewPayment({ ...newPayment, phone: e.target.value })}
                />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={newPayment.cardNumber}
                    onChange={(e) => setNewPayment({ ...newPayment, cardNumber: e.target.value.replace(/\D/g, "").slice(0, 16) })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={newPayment.expiry}
                      onChange={(e) => setNewPayment({ ...newPayment, expiry: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvc">CVC</Label>
                    <Input
                      id="cvc"
                      placeholder="123"
                      value={newPayment.cvc}
                      onChange={(e) => setNewPayment({ ...newPayment, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPayment(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddPayment}>Add Payment Method</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Payment Confirmation */}
      <AlertDialog open={!!paymentToDelete} onOpenChange={() => setPaymentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Payment Method</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this payment method? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => paymentToDelete && handleRemovePayment(paymentToDelete)}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Account Confirmation */}
      <AlertDialog open={showDeleteAccount} onOpenChange={setShowDeleteAccount}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete Account
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>
                This action is permanent and cannot be undone. All your data, including:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Your profile information</li>
                <li>Property listings</li>
                <li>Messages and conversations</li>
                <li>Payment history</li>
              </ul>
              <p>will be permanently deleted.</p>
              <div className="pt-4">
                <Label htmlFor="confirmDelete" className="text-foreground">
                  Type <span className="font-bold">DELETE</span> to confirm:
                </Label>
                <Input
                  id="confirmDelete"
                  className="mt-2"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmText("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== "DELETE"}
            >
              Delete My Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
