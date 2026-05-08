"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme/context";
import { useProfile } from "@/lib/profile-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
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
  Building2,
  Banknote,
  Plus,
  Trash2,
  Crown,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountTitle: string;
  isPrimary: boolean;
}

export default function LandlordSettingsPage() {
  const searchParams = useSearchParams();
  const { language, setLanguage, isRtl } = useI18n();
  const { theme, setTheme } = useTheme();
  const { profile, updateProfile, upgradeToPro, downgradeToFree } = useProfile();
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    newInquiries: true,
    paymentReceived: true,
    tenantMessages: true,
    marketing: false,
  });

  // Handle tab query parameter
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && ["profile", "subscription", "business", "notifications", "security", "appearance", "payout"].includes(tab)) {
      setActiveTab(tab);
      // Clean up URL
      window.history.replaceState({}, "", "/landlord/settings");
    }
  }, [searchParams]);

  // Bank Account State
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    { id: "1", bankName: "HBL", accountNumber: "1234567890", accountTitle: "Ahmed Khan", isPrimary: true },
  ]);
  const [showAddBankDialog, setShowAddBankDialog] = useState(false);
  const [showEditBankDialog, setShowEditBankDialog] = useState(false);
  const [selectedBank, setSelectedBank] = useState<BankAccount | null>(null);
  const [deleteBankId, setDeleteBankId] = useState<string | null>(null);
  const [bankFormData, setBankFormData] = useState({
    bankName: "",
    accountNumber: "",
    accountTitle: "",
  });

  const handleAddBankAccount = () => {
    if (!bankFormData.bankName || !bankFormData.accountNumber || !bankFormData.accountTitle) {
      toast.error("Please fill in all bank details");
      return;
    }
    const newAccount: BankAccount = {
      id: Date.now().toString(),
      bankName: bankFormData.bankName,
      accountNumber: bankFormData.accountNumber,
      accountTitle: bankFormData.accountTitle,
      isPrimary: bankAccounts.length === 0,
    };
    setBankAccounts(prev => [...prev, newAccount]);
    setShowAddBankDialog(false);
    setBankFormData({ bankName: "", accountNumber: "", accountTitle: "" });
    toast.success("Bank account added successfully");
  };

  const handleEditBankAccount = () => {
    if (!selectedBank || !bankFormData.bankName || !bankFormData.accountNumber || !bankFormData.accountTitle) {
      toast.error("Please fill in all bank details");
      return;
    }
    setBankAccounts(prev => prev.map(account =>
      account.id === selectedBank.id
        ? { ...account, ...bankFormData }
        : account
    ));
    setShowEditBankDialog(false);
    setSelectedBank(null);
    setBankFormData({ bankName: "", accountNumber: "", accountTitle: "" });
    toast.success("Bank account updated successfully");
  };

  const handleDeleteBankAccount = () => {
    if (!deleteBankId) return;
    const accountToDelete = bankAccounts.find(a => a.id === deleteBankId);
    setBankAccounts(prev => {
      const filtered = prev.filter(a => a.id !== deleteBankId);
      if (accountToDelete?.isPrimary && filtered.length > 0) {
        filtered[0].isPrimary = true;
      }
      return filtered;
    });
    setDeleteBankId(null);
    toast.success("Bank account removed");
  };

  const setPrimaryBank = (id: string) => {
    setBankAccounts(prev => prev.map(account => ({
      ...account,
      isPrimary: account.id === id
    })));
    toast.success("Primary bank account updated");
  };

  const openEditBankDialog = (account: BankAccount) => {
    setSelectedBank(account);
    setBankFormData({
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountTitle: account.accountTitle,
    });
    setShowEditBankDialog(true);
  };

  const themes = [
    { id: "light", label: "Light", color: "bg-white border-2 border-border" },
    { id: "dark", label: "Dark", color: "bg-zinc-900" },
    { id: "realestate", label: "Real Estate", color: "bg-amber-50" },
    { id: "midnight", label: "Midnight", color: "bg-slate-900" },
  ] as const;

  // Subscription state - use profile context for currentPlan
  const currentPlan = profile.subscription;
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentStep, setPaymentStep] = useState<"card" | "confirm" | "processing" | "success">("card");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    name: "",
    expiry: "",
    cvc: "",
  });

  const subscriptionPlans = [
    {
      id: "free",
      name: "Free",
      price: "PKR 0",
      period: "",
      description: "List up to 2 properties",
      features: ["List 2 properties", "Basic tenant inquiries", "Standard support"],
      current: currentPlan === "free",
    },
    {
      id: "professional",
      name: "Professional",
      price: "PKR 1,999",
      period: "/month",
      description: "For professional landlords",
      features: [
        "Unlimited properties",
        "AI-powered tenant screening",
        "Smart payment collection",
        "Advanced analytics & reports",
        "AI rent prediction",
        "Priority 24/7 support",
        "Custom lease templates",
        "Escrow management"
      ],
      current: currentPlan === "professional",
      highlighted: true,
    },
  ];

  const handleUpgrade = () => {
    setShowPaymentDialog(true);
    setPaymentStep("card");
  };

  const processPayment = async () => {
    setPaymentStep("processing");
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    setPaymentStep("success");
    upgradeToPro(); // Use context function
    toast.success("Welcome to Professional! Your account has been upgraded.");
  };

  const handleDowngrade = () => {
    downgradeToFree();
    toast.success("Downgraded to Free plan");
  };

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateProfile({ image: url });
      toast.success("Profile photo updated!");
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
          Manage your landlord account settings
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-7 h-auto gap-2 bg-transparent p-0">
          {[
            { value: "profile", icon: User, label: "Profile" },
            { value: "subscription", icon: Crown, label: "Subscription" },
            { value: "business", icon: Building2, label: "Business" },
            { value: "notifications", icon: Bell, label: "Notifications" },
            { value: "security", icon: Shield, label: "Security" },
            { value: "payout", icon: Banknote, label: "Payout" },
            { value: "appearance", icon: Palette, label: "Appearance" },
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
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal details</CardDescription>
                </div>
                <Badge 
                  className={cn(
                    "text-sm px-3 py-1",
                    currentPlan === "professional" 
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white" 
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {currentPlan === "professional" ? (
                    <>
                      <Crown className="h-4 w-4 mr-1" />
                      Pro Account
                    </>
                  ) : (
                    "Free Account"
                  )}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profile.image} />
                    <AvatarFallback>{profile.firstName[0]}{profile.lastName[0]}</AvatarFallback>
                  </Avatar>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleProfilePhotoChange}
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>
                <div>
                  <h3 className="font-semibold">Profile Photo</h3>
                  <p className="text-sm text-muted-foreground">
                    Verified landlords get more inquiries
                  </p>
                  {currentPlan === "professional" && (
                    <Badge className="mt-2 bg-amber-500/10 text-amber-600 border-amber-500/20">
                      <Crown className="h-3 w-3 mr-1" />
                      Professional Member
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input 
                    id="firstName" 
                    value={profile.firstName}
                    onChange={(e) => updateProfile({ firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input 
                    id="lastName" 
                    value={profile.lastName}
                    onChange={(e) => updateProfile({ lastName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={profile.email}
                    onChange={(e) => updateProfile({ email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    value={profile.phone}
                    onChange={(e) => updateProfile({ phone: e.target.value })}
                  />
                </div>
              </div>

              <Button onClick={() => toast.success("Profile saved successfully")}>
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
              <CardDescription>Manage your landlord subscription plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current Plan Banner */}
              <div className={cn(
                "p-4 rounded-xl border",
                currentPlan === "professional" 
                  ? "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30" 
                  : "bg-muted/50"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {currentPlan === "professional" ? (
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
                        {currentPlan === "professional" ? "Professional Plan" : "Free Plan"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {currentPlan === "professional" 
                          ? "You have access to all landlord features" 
                          : "Upgrade to list unlimited properties"}
                      </p>
                    </div>
                  </div>
                  {currentPlan === "professional" && (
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
                      if (!plan.current && plan.id === "professional") {
                        handleUpgrade();
                      } else if (!plan.current && plan.id === "free") {
                        handleDowngrade();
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
                        onClick={(e) => {
                          e.stopPropagation();
                          if (plan.id === "professional") {
                            handleUpgrade();
                          } else {
                            handleDowngrade();
                          }
                        }}
                      >
                        {plan.id === "professional" ? "Upgrade Now" : "Downgrade"}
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
                        A one-time 5% fee is charged only when your property is successfully rented. 
                        This covers agreement generation, tenant verification, and secure escrow services.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Escrow Info */}
              <Card className="border-emerald-500/30 bg-emerald-500/5">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <Shield className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium">Free Escrow Service</p>
                      <p className="text-sm text-muted-foreground">
                        Secure your advance rent payments with our free escrow service. 
                        Funds are released only after tenant move-in confirmation.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Tab */}
        <TabsContent value="business" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Details shown to potential tenants</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="businessName">Business Name (Optional)</Label>
                  <Input id="businessName" placeholder="Your property management company" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="bio">Bio / Description</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell tenants about yourself..."
                    defaultValue="Experienced property owner with 10+ years in real estate. I take pride in maintaining high-quality properties and building lasting relationships with tenants."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="responseTime">Average Response Time</Label>
                  <Select defaultValue="1hour">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15min">Within 15 minutes</SelectItem>
                      <SelectItem value="1hour">Within 1 hour</SelectItem>
                      <SelectItem value="24hours">Within 24 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yearsActive">Years in Business</Label>
                  <Input id="yearsActive" type="number" defaultValue="10" />
                </div>
              </div>

              <Button onClick={() => toast.success("Business info updated")}>
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Stay informed about your properties</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {[
                  { key: "email", icon: Mail, label: "Email Notifications", desc: "Receive updates via email" },
                  { key: "push", icon: Bell, label: "Push Notifications", desc: "Receive push notifications" },
                  { key: "sms", icon: Smartphone, label: "SMS Notifications", desc: "Get SMS for urgent matters" },
                  { key: "newInquiries", icon: Bell, label: "New Inquiries", desc: "When tenants inquire about your properties" },
                  { key: "paymentReceived", icon: Banknote, label: "Payment Received", desc: "When rent payments are received" },
                  { key: "tenantMessages", icon: Mail, label: "Tenant Messages", desc: "Messages from your tenants" },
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

              <Button onClick={() => toast.success("Preferences saved")}>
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
              <CardDescription>Keep your account secure</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter current password"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input id="newPassword" type={showPassword ? "text" : "password"} placeholder="Enter new password" />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input id="confirmPassword" type={showPassword ? "text" : "password"} placeholder="Confirm password" />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
              <Button onClick={() => toast.success("Password updated")}>
                Update Password
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>Protect your landlord account</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">Protect your earnings</p>
                  </div>
                </div>
                <Button variant="outline">Enable</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payout Tab */}
        <TabsContent value="payout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bank Accounts</CardTitle>
              <CardDescription>Where your rental income is deposited</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {bankAccounts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No bank accounts added. Add one to receive payouts.
                </div>
              ) : (
                bankAccounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 bg-green-600 rounded flex items-center justify-center text-white text-xs font-bold">
                        {account.bankName.substring(0, 3).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{account.bankName} Account ****{account.accountNumber.slice(-4)}</p>
                          {account.isPrimary && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Primary</span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{account.accountTitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!account.isPrimary && (
                        <Button variant="ghost" size="sm" onClick={() => setPrimaryBank(account.id)}>
                          Set Primary
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => openEditBankDialog(account)}>
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteBankId(account.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}

              <Button variant="outline" className="w-full" onClick={() => setShowAddBankDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Bank Account
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payout Schedule</CardTitle>
              <CardDescription>When you receive your earnings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Label>Payout Frequency</Label>
                <Select defaultValue="monthly">
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground">
                Next payout: April 15, 2026 - Estimated PKR 255,000
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Choose your preferred theme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id as "light" | "dark" | "realestate" | "midnight")}
                    className={cn(
                      "relative p-4 rounded-xl flex flex-col items-center gap-2 transition-all",
                      t.color,
                      theme === t.id
                        ? "ring-2 ring-primary ring-offset-2"
                        : "hover:ring-1 hover:ring-border"
                    )}
                  >
                    {theme === t.id && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                    )}
                    <div className={cn(
                      "w-8 h-8 rounded-full",
                      t.id === "light" && "bg-zinc-200",
                      t.id === "dark" && "bg-zinc-700",
                      t.id === "realestate" && "bg-amber-200",
                      t.id === "midnight" && "bg-slate-700"
                    )} />
                    <span className={cn(
                      "text-sm font-medium",
                      (t.id === "dark" || t.id === "midnight") && "text-white"
                    )}>
                      {t.label}
                    </span>
                  </button>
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
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setLanguage("en")}
                  className={cn(
                    "p-4 rounded-xl flex items-center gap-3 transition-all border",
                    language === "en"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <Globe className="h-5 w-5" />
                  <span className="font-medium">English</span>
                  {language === "en" && (
                    <Check className="h-4 w-4 text-primary ml-auto" />
                  )}
                </button>
                <button
                  onClick={() => setLanguage("ur")}
                  className={cn(
                    "p-4 rounded-xl flex items-center gap-3 transition-all border",
                    language === "ur"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <Globe className="h-5 w-5" />
                  <span className="font-medium font-urdu">اردو</span>
                  {language === "ur" && (
                    <Check className="h-4 w-4 text-primary ml-auto" />
                  )}
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Bank Account Dialog */}
      <Dialog open={showAddBankDialog} onOpenChange={setShowAddBankDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Bank Account</DialogTitle>
            <DialogDescription>
              Add a new bank account to receive your rental income
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Select
                value={bankFormData.bankName}
                onValueChange={(value) => setBankFormData({ ...bankFormData, bankName: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HBL">HBL - Habib Bank Limited</SelectItem>
                  <SelectItem value="MCB">MCB - Muslim Commercial Bank</SelectItem>
                  <SelectItem value="UBL">UBL - United Bank Limited</SelectItem>
                  <SelectItem value="ABL">ABL - Allied Bank Limited</SelectItem>
                  <SelectItem value="NBP">NBP - National Bank of Pakistan</SelectItem>
                  <SelectItem value="Meezan">Meezan Bank</SelectItem>
                  <SelectItem value="Faysal">Faysal Bank</SelectItem>
                  <SelectItem value="JazzCash">JazzCash</SelectItem>
                  <SelectItem value="Easypaisa">Easypaisa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number / IBAN</Label>
              <Input
                id="accountNumber"
                value={bankFormData.accountNumber}
                onChange={(e) => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
                placeholder="Enter account number or IBAN"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountTitle">Account Title</Label>
              <Input
                id="accountTitle"
                value={bankFormData.accountTitle}
                onChange={(e) => setBankFormData({ ...bankFormData, accountTitle: e.target.value })}
                placeholder="Name on the account"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowAddBankDialog(false);
              setBankFormData({ bankName: "", accountNumber: "", accountTitle: "" });
            }}>
              Cancel
            </Button>
            <Button onClick={handleAddBankAccount}>
              Add Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Bank Account Dialog */}
      <Dialog open={showEditBankDialog} onOpenChange={setShowEditBankDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Bank Account</DialogTitle>
            <DialogDescription>
              Update your bank account details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="editBankName">Bank Name</Label>
              <Select
                value={bankFormData.bankName}
                onValueChange={(value) => setBankFormData({ ...bankFormData, bankName: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HBL">HBL - Habib Bank Limited</SelectItem>
                  <SelectItem value="MCB">MCB - Muslim Commercial Bank</SelectItem>
                  <SelectItem value="UBL">UBL - United Bank Limited</SelectItem>
                  <SelectItem value="ABL">ABL - Allied Bank Limited</SelectItem>
                  <SelectItem value="NBP">NBP - National Bank of Pakistan</SelectItem>
                  <SelectItem value="Meezan">Meezan Bank</SelectItem>
                  <SelectItem value="Faysal">Faysal Bank</SelectItem>
                  <SelectItem value="JazzCash">JazzCash</SelectItem>
                  <SelectItem value="Easypaisa">Easypaisa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="editAccountNumber">Account Number / IBAN</Label>
              <Input
                id="editAccountNumber"
                value={bankFormData.accountNumber}
                onChange={(e) => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
                placeholder="Enter account number or IBAN"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editAccountTitle">Account Title</Label>
              <Input
                id="editAccountTitle"
                value={bankFormData.accountTitle}
                onChange={(e) => setBankFormData({ ...bankFormData, accountTitle: e.target.value })}
                placeholder="Name on the account"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowEditBankDialog(false);
              setSelectedBank(null);
              setBankFormData({ bankName: "", accountNumber: "", accountTitle: "" });
            }}>
              Cancel
            </Button>
            <Button onClick={handleEditBankAccount}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Bank Account Confirmation */}
      <AlertDialog open={!!deleteBankId} onOpenChange={() => setDeleteBankId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Bank Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this bank account? You will need to add another account to receive payouts.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBankAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Payment Dialog for Professional Upgrade */}
      <Dialog open={showPaymentDialog} onOpenChange={(open) => {
        if (!open && paymentStep !== "processing") {
          setShowPaymentDialog(false);
          setPaymentStep("card");
          setCardDetails({ number: "", name: "", expiry: "", cvc: "" });
        }
      }}>
        <DialogContent className="max-w-md">
          {paymentStep === "card" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-amber-500" />
                  Upgrade to Professional
                </DialogTitle>
                <DialogDescription>
                  Enter your card details to subscribe to the Professional plan
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl border border-amber-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Professional Plan</span>
                    <span className="text-lg font-bold">PKR 1,999/month</span>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500" />
                      Unlimited properties
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500" />
                      AI-powered features
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-500" />
                      Priority support
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.number}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "").slice(0, 16);
                        const formatted = value.replace(/(\d{4})(?=\d)/g, "$1 ");
                        setCardDetails({ ...cardDetails, number: formatted });
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cardName">Name on Card</Label>
                    <Input
                      id="cardName"
                      placeholder="AHMED KHAN"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Expiry Date</Label>
                      <Input
                        id="expiry"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "").slice(0, 4);
                          if (value.length >= 2) {
                            value = value.slice(0, 2) + "/" + value.slice(2);
                          }
                          setCardDetails({ ...cardDetails, expiry: value });
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvc">CVC</Label>
                      <Input
                        id="cvc"
                        placeholder="123"
                        type="password"
                        value={cardDetails.cvc}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvc: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg text-sm">
                  <Lock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">
                    Your payment information is encrypted and secure. We use industry-standard SSL encryption.
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                  disabled={!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvc}
                  onClick={() => setPaymentStep("confirm")}
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </DialogFooter>
            </>
          )}

          {paymentStep === "confirm" && (
            <>
              <DialogHeader>
                <DialogTitle>Confirm Subscription</DialogTitle>
                <DialogDescription>
                  Review your subscription details before confirming
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="p-4 border rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-semibold">Professional</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Billing</span>
                    <span>Monthly</span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="font-semibold">Total</span>
                    <span className="text-lg font-bold">PKR 1,999</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    Card ending in {cardDetails.number.slice(-4)}
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setPaymentStep("card")}>
                  Back
                </Button>
                <Button 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                  onClick={processPayment}
                >
                  Confirm & Pay
                </Button>
              </DialogFooter>
            </>
          )}

          {paymentStep === "processing" && (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <CreditCard className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Processing Payment</h3>
                <p className="text-sm text-muted-foreground">Please wait while we process your payment...</p>
              </div>
            </div>
          )}

          {paymentStep === "success" && (
            <>
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Check className="h-8 w-8 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Welcome to Professional!</h3>
                  <p className="text-sm text-muted-foreground">
                    Your account has been successfully upgraded. Enjoy all the premium features!
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <p className="text-lg font-bold text-primary">Unlimited</p>
                    <p className="text-xs text-muted-foreground">Properties</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <p className="text-lg font-bold text-primary">AI Features</p>
                    <p className="text-xs text-muted-foreground">Unlocked</p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  className="w-full"
                  onClick={() => {
                    setShowPaymentDialog(false);
                    setPaymentStep("card");
                    setCardDetails({ number: "", name: "", expiry: "", cvc: "" });
                  }}
                >
                  Start Exploring
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
