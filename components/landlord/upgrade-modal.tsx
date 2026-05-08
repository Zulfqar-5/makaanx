"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Crown,
  Check,
  CreditCard,
  Lock,
  ArrowRight,
  Sparkles,
  Building2,
  Brain,
  BarChart3,
  MessageSquare,
  FileText,
  Shield,
  Zap,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useProfile } from "@/lib/profile-context"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import Confetti from "react-confetti"

const PRO_FEATURES = [
  { icon: Building2, title: "Unlimited Properties", description: "No property limits" },
  { icon: Brain, title: "AI Property Health Score", description: "Smart property analysis" },
  { icon: Zap, title: "Smart Rent Optimizer", description: "AI-powered rent suggestions" },
  { icon: Shield, title: "Tenant Risk Prediction", description: "Risk assessment for tenants" },
  { icon: BarChart3, title: "Payment Forecast", description: "Revenue predictions" },
  { icon: MessageSquare, title: "AI Assistant", description: "24/7 AI-powered help" },
  { icon: FileText, title: "Auto Reports", description: "Monthly AI reports" },
  { icon: Sparkles, title: "Advanced Analytics", description: "Deep insights" },
]

export function UpgradeModal() {
  const { showUpgradePrompt, setShowUpgradePrompt, upgradeToPro } = useProfile()
  const [step, setStep] = useState<"features" | "payment" | "processing" | "success">("features")
  const [showConfetti, setShowConfetti] = useState(false)
  const [cardDetails, setCardDetails] = useState({
    number: "",
    name: "",
    expiry: "",
    cvc: "",
  })
  const containerRef = useRef<HTMLDivElement>(null)

  const handleClose = () => {
    if (step !== "processing") {
      setShowUpgradePrompt(false)
      setStep("features")
      setCardDetails({ number: "", name: "", expiry: "", cvc: "" })
      setShowConfetti(false)
    }
  }

  const processPayment = async () => {
    setStep("processing")
    await new Promise(resolve => setTimeout(resolve, 2500))
    setStep("success")
    setShowConfetti(true)
    upgradeToPro()
    toast.success("Welcome to MakaanX Pro!")
    
    // Auto close after confetti
    setTimeout(() => {
      handleClose()
    }, 4000)
  }

  return (
    <Dialog open={showUpgradePrompt} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg overflow-hidden" ref={containerRef}>
        {showConfetti && (
          <Confetti
            width={containerRef.current?.offsetWidth || 400}
            height={containerRef.current?.offsetHeight || 500}
            recycle={false}
            numberOfPieces={200}
            gravity={0.3}
          />
        )}
        
        <AnimatePresence mode="wait">
          {step === "features" && (
            <motion.div
              key="features"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500">
                    <Crown className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <DialogTitle>Unlock AI Property Intelligence</DialogTitle>
                    <DialogDescription>
                      Upgrade to Professional for PKR 1,999/month
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="py-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {PRO_FEATURES.map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-transparent hover:border-amber-500/30 transition-colors"
                    >
                      <feature.icon className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{feature.title}</p>
                        <p className="text-xs text-muted-foreground">{feature.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Professional Plan</p>
                      <p className="text-sm text-muted-foreground">Billed monthly</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">PKR 1,999</p>
                      <p className="text-xs text-muted-foreground">/month</p>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={handleClose}>
                  Maybe Later
                </Button>
                <Button
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white gap-2"
                  onClick={() => setStep("payment")}
                >
                  Continue to Payment
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </DialogFooter>
            </motion.div>
          )}

          {step === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-amber-500" />
                  Payment Details
                </DialogTitle>
                <DialogDescription>
                  Enter your card details to complete subscription
                </DialogDescription>
              </DialogHeader>

              <div className="py-4 space-y-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.number}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "").slice(0, 16)
                        const formatted = value.replace(/(\d{4})(?=\d)/g, "$1 ")
                        setCardDetails({ ...cardDetails, number: formatted })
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
                          let value = e.target.value.replace(/\D/g, "").slice(0, 4)
                          if (value.length >= 2) {
                            value = value.slice(0, 2) + "/" + value.slice(2)
                          }
                          setCardDetails({ ...cardDetails, expiry: value })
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
                    Your payment is encrypted and secure with SSL.
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setStep("features")}>
                  Back
                </Button>
                <Button
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  disabled={!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvc}
                  onClick={processPayment}
                >
                  Pay PKR 1,999
                </Button>
              </DialogFooter>
            </motion.div>
          )}

          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12 text-center"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center animate-pulse">
                <CreditCard className="h-8 w-8 text-amber-500" />
              </div>
              <h3 className="text-lg font-semibold mt-4">Processing Payment</h3>
              <p className="text-sm text-muted-foreground mt-1">Please wait...</p>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-8 text-center relative z-10"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30"
              >
                <Crown className="h-10 w-10 text-white" />
              </motion.div>
              <h3 className="text-xl font-bold mt-4">Welcome to MakaanX Pro!</h3>
              <p className="text-muted-foreground mt-2">
                You now have access to all AI-powered features
              </p>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-lg font-bold text-amber-500">Unlimited</p>
                  <p className="text-xs text-muted-foreground">Properties</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-lg font-bold text-amber-500">AI Features</p>
                  <p className="text-xs text-muted-foreground">Unlocked</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}
