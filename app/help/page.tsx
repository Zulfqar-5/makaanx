"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  ChevronDown,
  ChevronRight,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Shield,
  Home,
  CreditCard,
  Users,
  HelpCircle,
  ExternalLink,
  ArrowLeft,
  X,
  Send,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Navbar } from "@/components/marketing/navbar"
import { Footer } from "@/components/marketing/footer"
import Link from "next/link"
import { cn } from "@/lib/utils"

const categories = [
  {
    id: "finding-property",
    icon: Home,
    title: "Finding a Property",
    description: "Search, filter, and discover your perfect rental",
    articles: [
      { id: 1, title: "How to search for properties", content: "Use our advanced search filters to find properties by location, price range, number of bedrooms, and amenities. You can also save your search preferences for quick access later." },
      { id: 2, title: "Understanding property listings", content: "Each property listing includes photos, detailed descriptions, amenities, location map, and landlord information. Look for verified badges to ensure authenticity." },
      { id: 3, title: "Saving favorite properties", content: "Click the heart icon on any property to save it to your favorites. Access all saved properties from your dashboard for easy comparison." },
      { id: 4, title: "Scheduling property visits", content: "Once you find a property you like, click 'Schedule Visit' to request a viewing. The landlord will confirm the time, and you'll receive a notification." },
      { id: 5, title: "Comparing multiple properties", content: "Use our comparison tool to view multiple properties side by side. Compare prices, amenities, locations, and reviews to make an informed decision." },
      { id: 6, title: "Understanding rent prices", content: "Rent prices vary by location, property type, and amenities. Our AI provides market rate comparisons to help you understand if a price is fair." },
      { id: 7, title: "Filtering by amenities", content: "Filter properties by specific amenities like parking, furnished, WiFi, generator backup, and more to find exactly what you need." },
      { id: 8, title: "Location-based search", content: "Search by city, area, or even landmark. Our map view helps you visualize property locations relative to important places." },
      { id: 9, title: "New listing alerts", content: "Set up alerts to receive notifications when new properties matching your criteria are listed. Never miss a good opportunity." },
      { id: 10, title: "Virtual property tours", content: "Some listings include 360-degree virtual tours. Explore properties from the comfort of your home before scheduling an in-person visit." },
      { id: 11, title: "Reading property reviews", content: "Check reviews from previous tenants to understand the property and landlord better. Verified reviews carry more weight." },
      { id: 12, title: "Contacting landlords", content: "Use our secure messaging system to contact landlords directly. Your contact information remains private until you choose to share it." },
    ],
  },
  {
    id: "trust-verification",
    icon: Shield,
    title: "Trust & Verification",
    description: "Understand our AI trust scores and verification process",
    articles: [
      { id: 1, title: "What is the AI Trust Score?", content: "Our AI Trust Score ranges from 0-100 and evaluates users based on verification status, payment history, reviews, and platform behavior. Higher scores indicate more reliable users." },
      { id: 2, title: "How CNIC verification works", content: "Upload a clear photo of your CNIC during signup. Our OCR technology extracts information and verifies it against official records within 24-48 hours." },
      { id: 3, title: "Landlord verification process", content: "Landlords must verify their identity and property ownership documents. Verified landlords display a blue checkmark on their profiles." },
      { id: 4, title: "Improving your trust score", content: "Complete your profile, verify your CNIC, make timely payments, and maintain positive interactions to improve your trust score over time." },
      { id: 5, title: "What affects trust scores", content: "Factors include verification status, payment history, dispute records, review ratings, response time, and account age. Each factor is weighted by importance." },
      { id: 6, title: "Verified badges explained", content: "Blue badges indicate verified identity, green badges show verified payments, and gold badges are for premium members with excellent track records." },
      { id: 7, title: "Reporting suspicious users", content: "If you encounter suspicious activity, use the report button on their profile. Our team investigates all reports within 24 hours." },
      { id: 8, title: "Privacy and verification", content: "Your personal documents are encrypted and never shared with other users. Only verification status is publicly visible, not your actual documents." },
    ],
  },
  {
    id: "payments-billing",
    icon: CreditCard,
    title: "Payments & Billing",
    description: "Rent payments, receipts, and payment methods",
    articles: [
      { id: 1, title: "Accepted payment methods", content: "We accept JazzCash, Easypaisa, bank transfers, credit/debit cards (Visa, Mastercard), and cash at authorized collection points." },
      { id: 2, title: "Setting up automatic payments", content: "Enable auto-pay from your dashboard to automatically pay rent on the due date. Never miss a payment and maintain a good trust score." },
      { id: 3, title: "Understanding the 5% platform fee", content: "A one-time 5% fee is charged when you successfully rent a property. This covers agreement generation, verification, and escrow services." },
      { id: 4, title: "How escrow payments work", content: "Escrow holds your advance rent securely until move-in confirmation. If the deal falls through, you get a full refund. No extra fees for escrow." },
      { id: 5, title: "Downloading rent receipts", content: "Access all your payment receipts from the Payments section in your dashboard. Receipts can be downloaded as PDF for your records." },
      { id: 6, title: "Payment security measures", content: "All transactions use bank-grade SSL encryption. We never store your full card details on our servers." },
      { id: 7, title: "Refund policy", content: "Refunds for escrow payments are processed within 5-7 business days. Security deposits are refunded as per contract terms." },
      { id: 8, title: "Splitting rent with roommates", content: "Use our rent splitting feature to divide payments among roommates. Each person receives their own payment reminder and receipt." },
      { id: 9, title: "Late payment policy", content: "Late payments may affect your trust score. Contact your landlord through the platform if you anticipate payment delays." },
      { id: 10, title: "Currency and pricing", content: "All prices are in Pakistani Rupees (PKR). International payment methods are converted at current exchange rates." },
      { id: 11, title: "Payment disputes", content: "For payment issues, contact our support team with your transaction ID. We mediate between tenants and landlords for fair resolution." },
      { id: 12, title: "Invoice management", content: "Landlords can generate professional invoices for rent and utilities. Tenants receive these in their dashboard and via email." },
      { id: 13, title: "Subscription billing", content: "Premium subscriptions are billed monthly. You can cancel anytime, and access continues until the end of your billing period." },
      { id: 14, title: "Tax documentation", content: "Download annual payment summaries for tax purposes. These include all rent payments and platform fees paid during the year." },
      { id: 15, title: "Payment reminders", content: "Receive payment reminders via SMS, email, and app notifications. Customize reminder timing in your settings." },
    ],
  },
  {
    id: "roommate-matching",
    icon: Users,
    title: "Roommate Matching",
    description: "Find compatible roommates with our AI matching",
    articles: [
      { id: 1, title: "How AI matching works", content: "Our AI analyzes your lifestyle preferences, budget, location preferences, cleanliness habits, and schedule to find compatible roommates." },
      { id: 2, title: "Setting up your roommate profile", content: "Complete your roommate profile with honest information about your habits, preferences, and deal-breakers for better matches." },
      { id: 3, title: "Browsing potential roommates", content: "Swipe through potential matches. Right swipe to express interest, left to pass. Mutual matches allow you to start chatting." },
      { id: 4, title: "Safety tips for roommate meetings", content: "Always meet in public places first. Verify their identity through our platform before sharing personal information." },
      { id: 5, title: "Creating a roommate agreement", content: "Use our template to create a roommate agreement covering rent split, chores, guests, and other important topics." },
      { id: 6, title: "Resolving roommate conflicts", content: "Use our mediation service for roommate disputes. Our team helps facilitate productive conversations and fair resolutions." },
    ],
  },
  {
    id: "contracts-agreements",
    icon: FileText,
    title: "Contracts & Agreements",
    description: "Digital contracts and legal documentation",
    articles: [
      { id: 1, title: "Digital rental agreements", content: "Our legally-binding digital agreements are recognized under Pakistani law. Both parties sign electronically with verification." },
      { id: 2, title: "What's included in contracts", content: "Standard contracts cover rent amount, payment terms, security deposit, maintenance responsibilities, and termination clauses." },
      { id: 3, title: "Signing contracts digitally", content: "Review all terms carefully before signing. Digital signatures are verified through your account and CNIC verification." },
      { id: 4, title: "Contract templates", content: "Choose from various templates: standard rental, furnished rental, commercial lease, and roommate agreements." },
      { id: 5, title: "Modifying existing contracts", content: "Both parties must agree to modifications. Changes are tracked and require new signatures from all parties." },
      { id: 6, title: "Contract termination process", content: "Follow the termination notice period in your contract. Use our platform to formally notify the other party." },
      { id: 7, title: "Security deposit terms", content: "Standard deposits are 1-2 months rent. Contracts specify conditions for deposit return and deductions." },
      { id: 8, title: "Legal validity of e-contracts", content: "Digital contracts on MakaanX are legally enforceable under Pakistan Electronic Transactions Ordinance 2002." },
      { id: 9, title: "Downloading contract copies", content: "Download PDF copies of all your contracts from the dashboard. Keep copies for your records." },
      { id: 10, title: "Dispute resolution clause", content: "All contracts include a dispute resolution clause specifying mediation through MakaanX before legal action." },
    ],
  },
  {
    id: "account-settings",
    icon: HelpCircle,
    title: "Account & Settings",
    description: "Manage your profile, preferences, and security",
    articles: [
      { id: 1, title: "Updating your profile", content: "Keep your profile updated with current contact information, photo, and preferences for better matches and communication." },
      { id: 2, title: "Changing your password", content: "Go to Settings > Security to change your password. Use a strong password with letters, numbers, and symbols." },
      { id: 3, title: "Two-factor authentication", content: "Enable 2FA for extra security. You'll receive a code via SMS or authenticator app when logging in." },
      { id: 4, title: "Notification preferences", content: "Customize which notifications you receive via email, SMS, and push notifications in Settings > Notifications." },
      { id: 5, title: "Switching between tenant and landlord", content: "You can have both roles. Switch between tenant and landlord dashboards from the account menu." },
      { id: 6, title: "Deleting your account", content: "Contact support to delete your account. Note that active contracts must be completed first." },
      { id: 7, title: "Privacy settings", content: "Control who can see your profile, contact information, and activity. Adjust settings in Privacy section." },
      { id: 8, title: "Language preferences", content: "MakaanX supports English and Urdu. Change your language preference in Settings > Appearance." },
      { id: 9, title: "Managing subscription plans", content: "View and manage your subscription from Settings > Subscription. Upgrade, downgrade, or cancel anytime." },
    ],
  },
]

const popularFAQs = [
  {
    question: "How does the AI Trust Score work?",
    answer:
      "Our AI Trust Score analyzes multiple factors including CNIC verification status, payment history, previous landlord reviews, employment verification, and behavioral patterns. The score ranges from 0-100, with higher scores indicating more trustworthy users. Properties and users with scores above 80 are considered highly reliable.",
  },
  {
    question: "How do I verify my CNIC?",
    answer:
      "During signup, you can verify your CNIC by uploading a clear photo of your National Identity Card. Our system uses OCR technology to extract information and verify it against NADRA records. Verification typically takes 24-48 hours. You can also visit one of our partner verification centers for instant verification.",
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "We accept multiple payment methods including JazzCash, Easypaisa, bank transfers (all major Pakistani banks), debit/credit cards (Visa, Mastercard), and cash payments at authorized collection points. All digital payments are secured with bank-grade encryption.",
  },
  {
    question: "How does roommate matching work?",
    answer:
      "Our AI-powered roommate matching considers your lifestyle preferences, budget range, location preferences, cleanliness habits, work schedule, and social preferences. You can swipe through potential matches, and when both parties express interest, you can start chatting to discuss arrangements.",
  },
  {
    question: "What if I have a dispute with my landlord?",
    answer:
      "MakaanX provides a built-in dispute resolution system. You can file a complaint through your dashboard, and our team will mediate between you and your landlord. We review all evidence including chat history, payment records, and contract terms. Most disputes are resolved within 7-14 days.",
  },
  {
    question: "How do I list my property as a landlord?",
    answer:
      "Sign up or log in, select 'Landlord' as your role, and click 'Add Property' from your dashboard. You'll need to provide property details, upload photos, set rental terms, and verify your ownership documents. Properties are reviewed within 24 hours before going live.",
  },
  {
    question: "Is my personal information secure?",
    answer:
      "Yes, we take security seriously. All data is encrypted using AES-256 encryption, stored on secure servers in Pakistan, and never shared with third parties without your consent. We comply with Pakistan's data protection regulations and follow international security standards.",
  },
  {
    question: "Can I schedule property visits?",
    answer:
      "Yes! Once you find a property you like, you can request a visit through the platform. The landlord will receive your request and can accept or suggest alternative times. You'll receive notifications about the visit status and reminders before the scheduled time.",
  },
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<{ title: string; content: string } | null>(null)
  const [showLiveChat, setShowLiveChat] = useState(false)
  const [chatMessage, setChatMessage] = useState("")
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "agent"; message: string }[]>([
    { sender: "agent", message: "Hello! Welcome to MakaanX support. How can I help you today?" }
  ])

  const currentCategory = categories.find(c => c.id === selectedCategory)

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return
    setChatMessages(prev => [...prev, { sender: "user", message: chatMessage }])
    setChatMessage("")
    // Simulate agent response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        sender: "agent", 
        message: "Thank you for your message. One of our support agents will respond shortly. In the meantime, you can browse our FAQ section for quick answers." 
      }])
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              How can we help you?
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Search our knowledge base or browse categories below
            </p>

            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg rounded-xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            {!selectedCategory && !selectedArticle && (
              <motion.div
                key="categories"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-8">
                  Browse by Category
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((category, index) => (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card 
                        className="group cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all"
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                              <category.icon className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                                {category.title}
                                <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </h3>
                              <p className="text-sm text-muted-foreground mt-1">
                                {category.description}
                              </p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {category.articles.length} articles
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedCategory && !selectedArticle && currentCategory && (
              <motion.div
                key="articles"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Categories
                </button>
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <currentCategory.icon className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{currentCategory.title}</h2>
                    <p className="text-muted-foreground">{currentCategory.articles.length} articles</p>
                  </div>
                </div>
                <div className="grid gap-3">
                  {currentCategory.articles.map((article, index) => (
                    <motion.div
                      key={article.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <Card 
                        className="group cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
                        onClick={() => setSelectedArticle(article)}
                      >
                        <CardContent className="p-4 flex items-center justify-between">
                          <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {article.title}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {selectedArticle && (
              <motion.div
                key="article"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to {currentCategory?.title}
                </button>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">{selectedArticle.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{selectedArticle.content}</p>
                    <div className="mt-8 p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Was this article helpful? If you need more assistance, feel free to contact our support team.
                      </p>
                      <div className="flex gap-2 mt-3">
                        <Button variant="outline" size="sm">Yes, it helped</Button>
                        <Button variant="outline" size="sm" onClick={() => setShowLiveChat(true)}>No, I need more help</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Popular FAQs */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground mb-8">
            Frequently Asked Questions
          </h2>
          <Accordion type="single" collapsible className="space-y-4">
            {popularFAQs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AccordionItem
                  value={`item-${index}`}
                  className="bg-card border border-border rounded-xl px-6 overflow-hidden"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-5">
                    <span className="font-medium text-foreground">
                      {faq.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Contact Options */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Still need help?
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Live Chat</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Chat with our support team in real-time
              </p>
              <Button className="w-full" onClick={() => setShowLiveChat(true)}>Start Chat</Button>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Call Us</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Available 9 AM - 9 PM (PKT)
              </p>
              <a href="tel:+923001234567">
                <Button variant="outline" className="w-full">
                  +92 300 1234567
                </Button>
              </a>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Email</h3>
              <p className="text-sm text-muted-foreground mb-4">
                We reply within 24 hours
              </p>
              <Link href="/contact">
                <Button variant="outline" className="w-full">
                  Send Email
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Live Chat Widget */}
      <AnimatePresence>
        {showLiveChat && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 w-80 sm:w-96 z-50"
          >
            <Card className="shadow-2xl border-primary/20">
              <CardHeader className="bg-primary text-primary-foreground rounded-t-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">MakaanX Support</h3>
                      <p className="text-xs opacity-80">Online - Typically replies in minutes</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-primary-foreground hover:bg-primary-foreground/20"
                    onClick={() => setShowLiveChat(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-72 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "flex",
                        msg.sender === "user" ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                          msg.sender === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-muted rounded-bl-sm"
                        )}
                      >
                        {msg.message}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type your message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button size="icon" onClick={handleSendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}
