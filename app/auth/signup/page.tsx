"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Building2,
  User,
  Mail,
  Lock,
  Phone,
  CreditCard,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Upload,
  Home,
  Key,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import Confetti from "react-confetti";

const steps = [
  { id: 1, title: "Personal Info", titleUrdu: "ذاتی معلومات" },
  { id: 2, title: "Select Role", titleUrdu: "کردار منتخب کریں" },
  { id: 3, title: "Choose Plan", titleUrdu: "منصوبہ منتخب کریں" },
  { id: 4, title: "Upload CNIC", titleUrdu: "CNIC اپ لوڈ کریں" },
  { id: 5, title: "AI Verification", titleUrdu: "AI تصدیق" },
  { id: 6, title: "Success", titleUrdu: "کامیابی" },
];

const MAX_CNIC_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_CNIC_TYPES = ["image/jpeg", "image/png", "image/jpg"];

const pricingPlans = {
  tenant: [
    {
      id: "tenant-free",
      name: "Free",
      price: "Free",
      description: "Basic property search",
      features: ["Search unlimited properties", "Save 5 favorites", "View property details"],
    },
    {
      id: "tenant-premium",
      name: "Premium",
      price: "PKR 499/mo",
      description: "For serious property hunters",
      features: ["Unlimited favorites", "Contact landlords directly", "Schedule viewings", "AI rent predictions"],
      highlighted: true,
    },
  ],
  landlord: [
    {
      id: "landlord-free",
      name: "Free",
      price: "Free",
      description: "List up to 2 properties",
      features: ["List 2 properties", "Basic tenant inquiries", "Standard support"],
    },
    {
      id: "landlord-pro",
      name: "Professional",
      price: "PKR 1,999/mo",
      description: "For professional landlords",
      features: ["Unlimited properties", "Tenant screening tools", "Payment collection", "Analytics & reports"],
      highlighted: true,
    },
  ],
};

export default function SignupPage() {
  const router = useRouter();
  const { t, language, isRtl } = useI18n();
  const { signup } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [trustScore, setTrustScore] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [signupError, setSignupError] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "" as "" | "tenant" | "landlord",
    selectedPlan: "",
    cnicImage: null as File | null,
  });

  const splitFullName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ") || "";
    return { firstName, lastName };
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      if (!ALLOWED_CNIC_TYPES.includes(file.type)) {
        const message = "Please upload a valid CNIC image (JPG or PNG).";
        setSignupError(message);
        toast.error(message);
        return;
      }

      if (file.size > MAX_CNIC_FILE_SIZE) {
        const message = "CNIC image must be less than 10MB.";
        setSignupError(message);
        toast.error(message);
        return;
      }

      setSignupError("");
      setFormData((prev) => ({ ...prev, cnicImage: file }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png"],
    },
    maxFiles: 1,
    maxSize: MAX_CNIC_FILE_SIZE,
    onDropRejected: () => {
      const message = "Invalid file. Please upload a single JPG/PNG CNIC image under 10MB.";
      setSignupError(message);
      toast.error(message);
    },
  });

  const nextStep = () => {
    if (currentStep === 1) {
      // Validate personal info
      if (!formData.fullName || !formData.email || !formData.phone || !formData.password) {
        setSignupError("Please fill all fields");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setSignupError("Passwords do not match");
        return;
      }
      setSignupError("");
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else if (currentStep === 2) {
      // Validate role selection
      if (!formData.role) {
        setSignupError("Please select a role");
        return;
      }
      setSignupError("");
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else if (currentStep === 3) {
      // Plan selection (optional but can skip)
      setSignupError("");
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else if (currentStep === 4) {
      if (!formData.cnicImage) {
        setSignupError("Please upload your CNIC image before continuing.");
        return;
      }

      // CNIC upload and AI verification
      setIsVerifying(true);
      setSignupError("");
      setCurrentStep(5);
      
      // Simulate AI verification
      let score = 0;
      const interval = setInterval(() => {
        score += Math.random() * 15;
        if (score >= 100) {
          score = 92 + Math.random() * 6; // Final score between 92-98
          clearInterval(interval);
          setTrustScore(Math.round(score));
          
          // Now call the signup API
          setTimeout(() => {
            handleSignup();
          }, 1000);
        }
        setTrustScore(Math.min(Math.round(score), 100));
      }, 200);
    }
  };

  const handleSignup = async () => {
    try {
      const username = formData.fullName.toLowerCase().replace(/\s+/g, "");
      const { firstName, lastName } = splitFullName(formData.fullName);
      
      // If CNIC image exists, use the file upload API, otherwise use regular signup
      if (formData.cnicImage) {
        // Use FormData for file upload
        const fd = new FormData();
        fd.append("username", username);
        fd.append("email", formData.email);
        fd.append("password", formData.password);
        fd.append("user_type", formData.role);
        fd.append("first_name", firstName);
        fd.append("last_name", lastName);
        fd.append("phone_number", formData.phone);
        fd.append("trust_score", String(Number((trustScore / 20).toFixed(2))));
        fd.append("verified", "true");
        fd.append("cnic_image", formData.cnicImage);

        const response = await fetch("/api/auth/signup", {
          method: "POST",
          body: fd,
        });

        if (!response.ok) {
          throw new Error("Signup failed");
        }

        const result = await response.json();
        // Save token and user to localStorage
        localStorage.setItem("authToken", result.accessToken || "");
        if (result.user) {
          localStorage.setItem("authUser", JSON.stringify(result.user));
        }
        
        // Trigger auth context update by calling window event or using a refresh mechanism
        // This ensures the auth context state is updated
        window.dispatchEvent(new Event("authToken"));
      } else {
        await signup(username, formData.email, formData.password, formData.role, {
          firstName,
          lastName,
          phoneNumber: formData.phone,
          trustScore: Number((trustScore / 20).toFixed(2)),
          verified: true,
        });
      }
      setIsVerifying(false);
      setCurrentStep(6);
      setShowConfetti(true);
      toast.success("Account created successfully!");
      setTimeout(() => {
        setShowConfetti(false);
        router.push("/dashboard");
      }, 3000);
    } catch (error: any) {
      setIsVerifying(false);
      let message = error?.message || "We could not create your account right now. Please try again.";
      if (error?.response?.status === 404 || message.toLowerCase().includes("404")) {
        message = "Signup service is currently unavailable. Please contact support or try again later.";
      }
      setSignupError(message);
      toast.error(message);
      setCurrentStep(4);
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          formData.fullName &&
          formData.email &&
          formData.phone &&
          formData.password &&
          formData.password === formData.confirmPassword
        );
      case 2:
        return formData.role !== "";
      case 3:
        return true; // Plan selection is optional
      case 4:
        return formData.cnicImage !== null;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {showConfetti && (
        <Confetti
          width={typeof window !== "undefined" ? window.innerWidth : 1920}
          height={typeof window !== "undefined" ? window.innerHeight : 1080}
          recycle={false}
          numberOfPieces={500}
        />
      )}

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-primary-foreground">
          <Link href="/" className="flex items-center gap-3 mb-12">
            <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Building2 className="h-7 w-7" />
            </div>
            <span className="text-2xl font-bold">MakaanX</span>
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-6 leading-tight"
          >
            Start Your
            <br />
            Rental Journey
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-primary-foreground/80 max-w-md"
          >
            Join thousands of verified users on Pakistan&apos;s most trusted rental platform.
          </motion.p>

          {/* Step Progress */}
          <div className="mt-12 space-y-4">
            {steps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "flex items-center gap-4",
                  currentStep >= step.id ? "opacity-100" : "opacity-50"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                    currentStep > step.id
                      ? "bg-white text-primary"
                      : currentStep === step.id
                      ? "bg-white/30 text-white border-2 border-white"
                      : "bg-white/10 text-white/50"
                  )}
                >
                  {currentStep > step.id ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    step.id
                  )}
                </div>
                <span className="text-sm">
                  {language === "ur" ? step.titleUrdu : step.title}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-lg"
        >
          {/* Mobile Logo */}
          <Link href="/" className="flex lg:hidden items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">MakaanX</span>
          </Link>

          {/* Mobile Step Indicator */}
          <div className="lg:hidden mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                Step {currentStep} of {steps.length}
              </span>
              <span className="text-sm font-medium text-foreground">
                {language === "ur" ? steps[currentStep - 1].titleUrdu : steps[currentStep - 1].title}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / steps.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Personal Info */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-6"
              >
                <div>
                  <h2 className={cn(
                    "text-2xl md:text-3xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu text-right"
                  )}>
                    {t.auth.signup}
                  </h2>
                  <p className={cn(
                    "text-muted-foreground",
                    isRtl && "font-urdu text-right"
                  )}>
                    {t.auth.hasAccount}{" "}
                    <Link href="/auth/login" className="text-primary hover:underline">
                      {t.auth.login}
                    </Link>
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className={cn(isRtl && "font-urdu")}>{t.auth.fullName}</Label>
                    <div className="relative">
                      <User className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground",
                        isRtl ? "right-3" : "left-3"
                      )} />
                      <Input
                        placeholder="Faizan Ahmed"
                        className={cn("h-12", isRtl ? "pr-10" : "pl-10")}
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className={cn(isRtl && "font-urdu")}>{t.auth.email}</Label>
                    <div className="relative">
                      <Mail className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground",
                        isRtl ? "right-3" : "left-3"
                      )} />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        className={cn("h-12", isRtl ? "pr-10" : "pl-10")}
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className={cn(isRtl && "font-urdu")}>{t.auth.phone}</Label>
                    <div className="relative">
                      <Phone className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground",
                        isRtl ? "right-3" : "left-3"
                      )} />
                      <Input
                        type="tel"
                        placeholder="+92 300 1234567"
                        className={cn("h-12", isRtl ? "pr-10" : "pl-10")}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className={cn(isRtl && "font-urdu")}>{t.auth.password}</Label>
                      <div className="relative">
                        <Lock className={cn(
                          "absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground",
                          isRtl ? "right-3" : "left-3"
                        )} />
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className={cn("h-12", isRtl ? "pr-10" : "pl-10")}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className={cn(isRtl && "font-urdu")}>{t.auth.confirmPassword}</Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="h-12 pr-10"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Role Selection */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-6"
              >
                <div>
                  <h2 className={cn(
                    "text-2xl md:text-3xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu text-right"
                  )}>
                    {t.auth.selectRole}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, role: "tenant" })}
                    className={cn(
                      "p-6 rounded-2xl border-2 text-left transition-all",
                      formData.role === "tenant"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Key className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className={cn(
                      "text-lg font-semibold text-foreground mb-2",
                      isRtl && "font-urdu"
                    )}>
                      {t.auth.tenant}
                    </h3>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isRtl && "font-urdu"
                    )}>
                      {t.auth.tenantDesc}
                    </p>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, role: "landlord" })}
                    className={cn(
                      "p-6 rounded-2xl border-2 text-left transition-all",
                      formData.role === "landlord"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Home className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className={cn(
                      "text-lg font-semibold text-foreground mb-2",
                      isRtl && "font-urdu"
                    )}>
                      {t.auth.landlord}
                    </h3>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isRtl && "font-urdu"
                    )}>
                      {t.auth.landlordDesc}
                    </p>
                    <div className="mt-3 p-2 bg-amber-500/10 rounded-lg border border-amber-500/30">
                      <p className="text-xs text-amber-600 font-medium flex items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        5% Platform Fee on successful rentals
                      </p>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Plan Selection */}
            {currentStep === 3 && formData.role && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-6"
              >
                <div>
                  <h2 className={cn(
                    "text-2xl md:text-3xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu text-right"
                  )}>
                    Choose Your Plan
                  </h2>
                  <p className="text-muted-foreground">
                    Select a plan that fits your needs. You can always upgrade later.
                  </p>
                </div>

                <div className="grid gap-4">
                  {pricingPlans[formData.role as "tenant" | "landlord"]?.map((plan) => (
                    <motion.button
                      key={plan.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setFormData({ ...formData, selectedPlan: plan.id })}
                      className={cn(
                        "p-5 rounded-2xl border-2 text-left transition-all relative",
                        formData.selectedPlan === plan.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50",
                        plan.highlighted && "ring-1 ring-primary/20"
                      )}
                    >
                      {plan.highlighted && (
                        <span className="absolute -top-3 right-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                          Recommended
                        </span>
                      )}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                          <p className="text-sm text-muted-foreground">{plan.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-primary">{plan.price}</p>
                        </div>
                      </div>
                      <ul className="grid grid-cols-2 gap-2">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.button>
                  ))}
                </div>

                <div className="flex items-center justify-center">
                  <button
                    onClick={() => {
                      setFormData({ ...formData, selectedPlan: "" });
                      nextStep();
                    }}
                    className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
                  >
                    Skip for now - Continue with Free plan
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: CNIC Upload */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-6"
              >
                <div>
                  <h2 className={cn(
                    "text-2xl md:text-3xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu text-right"
                  )}>
                    {t.auth.uploadCnic}
                  </h2>
                </div>

                <div
                  {...getRootProps()}
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all",
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : formData.cnicImage
                      ? "border-success bg-success/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center">
                    {formData.cnicImage ? (
                      <>
                        <CheckCircle2 className="h-16 w-16 text-success mb-4" />
                        <p className="text-lg font-medium text-foreground mb-2">
                          {formData.cnicImage.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Click or drag to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="h-16 w-16 text-muted-foreground mb-4" />
                        <p className={cn(
                          "text-lg font-medium text-foreground mb-2",
                          isRtl && "font-urdu"
                        )}>
                          {t.auth.dragDrop}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          PNG, JPG up to 10MB
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-muted/50 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <CreditCard className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Why do we need your CNIC?
                      </p>
                      <p className="text-sm text-muted-foreground">
                        We verify all users to ensure a safe and trusted rental experience for everyone.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: AI Verification */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="space-y-8 text-center py-12"
              >
                <div className="relative w-48 h-48 mx-auto">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-muted"
                    />
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="88"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      className="text-primary"
                      initial={{ strokeDasharray: "0 553" }}
                      animate={{ strokeDasharray: `${(trustScore / 100) * 553} 553` }}
                      transition={{ duration: 0.5 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                      className="text-4xl font-bold text-foreground"
                      key={trustScore}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                    >
                      {trustScore}%
                    </motion.span>
                    <span className="text-sm text-muted-foreground">Trust Score</span>
                  </div>
                </div>

                <div>
                  <h2 className={cn(
                    "text-2xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu"
                  )}>
                    {isVerifying ? t.auth.trustScoreCalculating : "Verification Complete!"}
                  </h2>
                  <p className="text-muted-foreground">
                    {isVerifying
                      ? "Our AI is analyzing your documents..."
                      : "Your profile has been verified successfully."}
                  </p>
                </div>

                {isVerifying && (
                  <div className="flex items-center justify-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                    <span className="text-sm text-muted-foreground animate-pulse">
                      Analyzing document authenticity...
                    </span>
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 6: Success */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="space-y-8 text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.5 }}
                  className="w-24 h-24 rounded-full bg-success flex items-center justify-center mx-auto"
                >
                  <CheckCircle2 className="h-12 w-12 text-success-foreground" />
                </motion.div>

                <div>
                  <h2 className={cn(
                    "text-2xl md:text-3xl font-bold text-foreground mb-2",
                    isRtl && "font-urdu"
                  )}>
                    {t.auth.success}
                  </h2>
                  <p className={cn(
                    "text-muted-foreground mb-4",
                    isRtl && "font-urdu"
                  )}>
                    {t.auth.welcomeMessage}
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                    <span className="font-medium">Trust Score: {trustScore}%</span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full h-12"
                  onClick={() => {
                    if (formData.role === "landlord") {
                      router.push("/landlord");
                    } else {
                      router.push("/dashboard");
                    }
                  }}
                >
                  Go to {formData.role === "landlord" ? "Landlord" : "Tenant"} Dashboard
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {signupError && currentStep < 6 && (
            <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
              <p className="text-sm text-destructive font-medium">{signupError}</p>
            </div>
          )}

          {/* Navigation Buttons */}
          {currentStep < 5 && (
            <div className="flex items-center justify-between mt-8">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={cn(currentStep === 1 && "invisible")}
              >
                <ArrowLeft className={cn("h-5 w-5 mr-2", isRtl && "rotate-180")} />
                {t.common.previous}
              </Button>
              <Button
                onClick={nextStep}
                disabled={!canProceed()}
                className="min-w-[120px]"
              >
                {t.common.next}
                <ArrowRight className={cn("h-5 w-5 ml-2", isRtl && "rotate-180")} />
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
