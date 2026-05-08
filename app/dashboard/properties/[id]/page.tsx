"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Star,
  MapPin,
  BedDouble,
  Bath,
  Square,
  Heart,
  Share2,
  BadgeCheck,
  Car,
  Wifi,
  Snowflake,
  Shield,
  Dumbbell,
  Trees,
  ArrowLeft,
  Calendar,
  TrendingDown,
  Phone,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

const property = {
  id: 1,
  title: "Modern Apartment in DHA Phase 5",
  location: "DHA Phase 5, Lahore",
  fullAddress: "House 123, Street 45, DHA Phase 5, Lahore Cantt",
  price: 85000,
  beds: 3,
  baths: 2,
  sqft: 1800,
  trustScore: 94,
  verified: true,
  marketPrice: 92000,
  description: "Beautifully designed modern apartment in the heart of DHA Phase 5. This spacious 3-bedroom apartment features contemporary finishes, large windows with plenty of natural light, and a modern open-plan kitchen. Perfect for families looking for a comfortable and secure living space.",
  amenities: [
    { icon: Car, label: "Parking" },
    { icon: Wifi, label: "High-Speed Internet" },
    { icon: Snowflake, label: "Air Conditioning" },
    { icon: Shield, label: "24/7 Security" },
    { icon: Dumbbell, label: "Gym Access" },
    { icon: Trees, label: "Garden" },
  ],
  images: [
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=600&fit=crop",
  ],
  owner: {
    name: "Ahmed Hassan",
    avatar: "AH",
    trustScore: 96,
    responseTime: "Usually responds within 2 hours",
    totalListings: 5,
    memberSince: "2023",
  },
};

export default function PropertyDetailsPage() {
  const { t, isRtl } = useI18n();
  const router = useRouter();
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showCallDialog, setShowCallDialog] = useState(false);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [visitDate, setVisitDate] = useState<Date | undefined>(undefined);
  const [visitTime, setVisitTime] = useState("");
  const [messageText, setMessageText] = useState("");

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const savingsPercentage = Math.round(((property.marketPrice - property.price) / property.marketPrice) * 100);

  const handleScheduleVisit = () => {
    if (!visitDate || !visitTime) {
      toast.error("Please select both date and time");
      return;
    }
    toast.success(`Visit scheduled for ${format(visitDate, "PPP")} at ${visitTime}`);
    setShowScheduleDialog(false);
    setVisitDate(undefined);
    setVisitTime("");
  };

  const handleCall = () => {
    toast.success("Connecting you to the landlord...");
    setShowCallDialog(false);
    // In a real app, this would initiate a call
    setTimeout(() => {
      toast.info("Call feature will be available soon. The landlord has been notified.");
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) {
      toast.error("Please enter a message");
      return;
    }
    toast.success("Message sent to " + property.owner.name);
    setShowMessageDialog(false);
    setMessageText("");
    // Navigate to messages after a short delay
    setTimeout(() => {
      router.push("/dashboard/messages");
    }, 1000);
  };

  const handleShare = async (method: string) => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `Check out this property: ${property.title} - Rs ${property.price.toLocaleString()}/month`;
    
    switch (method) {
      case "copy":
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
        break;
      case "whatsapp":
        window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
        break;
      case "facebook":
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");
        break;
      case "twitter":
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
        break;
      case "email":
        window.open(`mailto:?subject=${encodeURIComponent("Check out this property")}&body=${encodeURIComponent(text + "\n\n" + url)}`, "_blank");
        break;
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Back Button */}
      <div>
        <Link href="/dashboard/properties">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            Back to Properties
          </Button>
        </Link>
      </div>

      {/* Image Gallery with Parallax Effect */}
      <div className="relative h-[300px] md:h-[400px] lg:h-[500px] rounded-2xl overflow-hidden group">
        <motion.img
          key={currentImage}
          src={property.images[currentImage]}
          alt={property.title}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full h-full object-cover"
        />
        
        {/* Navigation Arrows */}
        <button
          onClick={prevImage}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextImage}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Image Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {property.images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                index === currentImage ? "w-6 bg-white" : "bg-white/50"
              )}
            />
          ))}
        </div>

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge className="bg-primary text-primary-foreground gap-1 text-sm">
            <Star className="h-4 w-4 fill-current" />
            {property.trustScore}% Trust Score
          </Badge>
          {property.verified && (
            <Badge className="bg-success text-success-foreground gap-1">
              <BadgeCheck className="h-4 w-4" />
              Verified
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Button
            variant="secondary"
            size="icon"
            className="bg-white/90 hover:bg-white"
            onClick={() => setIsFavorite(!isFavorite)}
          >
            <Heart className={cn(
              "h-5 w-5",
              isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"
            )} />
          </Button>
          <Button 
            variant="secondary" 
            size="icon" 
            className="bg-white/90 hover:bg-white"
            onClick={() => setShowShareDialog(true)}
          >
            <Share2 className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {property.images.map((image, index) => (
          <button
            key={index}
            onClick={() => setCurrentImage(index)}
            className={cn(
              "w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors",
              index === currentImage ? "border-primary" : "border-transparent"
            )}
          >
            <img src={image} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title & Location */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {property.title}
            </h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {property.fullAddress}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-6 p-4 bg-muted/30 rounded-xl">
            <div className="flex items-center gap-2">
              <BedDouble className="h-5 w-5 text-primary" />
              <span className="font-medium">{property.beds} Bedrooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="h-5 w-5 text-primary" />
              <span className="font-medium">{property.baths} Bathrooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Square className="h-5 w-5 text-primary" />
              <span className="font-medium">{property.sqft} sq ft</span>
            </div>
          </div>

          {/* Description */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {property.description}
              </p>
            </CardContent>
          </Card>

          {/* Amenities */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Amenities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity, index) => {
                  const Icon = amenity.icon;
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <span className="font-medium text-foreground">{amenity.label}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* AI Price Prediction */}
          <Card className="border-border bg-gradient-to-br from-primary/5 to-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-success" />
                AI Price Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-background rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Listed Price</p>
                  <p className="text-2xl font-bold text-foreground">
                    Rs {property.price.toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-background rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Market Price</p>
                  <p className="text-2xl font-bold text-muted-foreground">
                    Rs {property.marketPrice.toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-success/10 rounded-xl">
                  <p className="text-sm text-success mb-1">Your Savings</p>
                  <p className="text-2xl font-bold text-success">
                    {savingsPercentage}% Below Market
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center">
                Our AI analyzed 500+ similar properties to provide this estimate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Sticky Booking Card */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-24 space-y-6">
            <Card className="border-border">
              <CardContent className="p-6">
                {/* Price */}
                <div className="mb-6">
                  <p className="text-3xl font-bold text-foreground">
                    Rs {property.price.toLocaleString()}
                    <span className="text-base font-normal text-muted-foreground">/month</span>
                  </p>
                  <Badge className="bg-success/10 text-success gap-1 mt-2">
                    <TrendingDown className="h-3 w-3" />
                    {savingsPercentage}% below market
                  </Badge>
                </div>

                {/* Owner Info */}
                <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-xl mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                    {property.owner.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{property.owner.name}</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-3 w-3 fill-primary text-primary" />
                      <span>{property.owner.trustScore}% Trust Score</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-6">
                  {property.owner.responseTime}
                </p>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button 
                    className="w-full h-12 text-base gap-2"
                    onClick={() => setShowScheduleDialog(true)}
                  >
                    <Calendar className="h-5 w-5" />
                    Schedule Visit
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="h-11 gap-2"
                      onClick={() => setShowCallDialog(true)}
                    >
                      <Phone className="h-4 w-4" />
                      Call
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-11 gap-2"
                      onClick={() => setShowMessageDialog(true)}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Message
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trust Score Card */}
            <Card className="border-border">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Trust Score Breakdown</h3>
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-muted"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r="56"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      className="text-primary"
                      initial={{ strokeDasharray: "0 352" }}
                      animate={{ strokeDasharray: `${(property.trustScore / 100) * 352} 352` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-foreground">
                      {property.trustScore}%
                    </span>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Owner Verification</span>
                    <span className="text-success">Verified</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Document Check</span>
                    <span className="text-success">Passed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Property Visit</span>
                    <span className="text-success">Confirmed</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Schedule Visit Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule a Visit</DialogTitle>
            <DialogDescription>
              Choose a date and time to visit {property.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Calendar className="mr-2 h-4 w-4" />
                    {visitDate ? format(visitDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={visitDate}
                    onSelect={setVisitDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Select Time</Label>
              <Select value={visitTime} onValueChange={setVisitTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a time slot" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="09:00 AM">09:00 AM</SelectItem>
                  <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                  <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                  <SelectItem value="12:00 PM">12:00 PM</SelectItem>
                  <SelectItem value="02:00 PM">02:00 PM</SelectItem>
                  <SelectItem value="03:00 PM">03:00 PM</SelectItem>
                  <SelectItem value="04:00 PM">04:00 PM</SelectItem>
                  <SelectItem value="05:00 PM">05:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleScheduleVisit}>
              Confirm Visit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Call Dialog */}
      <Dialog open={showCallDialog} onOpenChange={setShowCallDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Contact Landlord</DialogTitle>
            <DialogDescription>
              You are about to call {property.owner.name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Phone className="h-10 w-10 text-primary" />
            </div>
            <p className="text-lg font-semibold">{property.owner.name}</p>
            <p className="text-muted-foreground text-sm mt-1">{property.owner.responseTime}</p>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setShowCallDialog(false)}>
              Cancel
            </Button>
            <Button className="flex-1 gap-2" onClick={handleCall}>
              <Phone className="h-4 w-4" />
              Call Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={showMessageDialog} onOpenChange={setShowMessageDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Message</DialogTitle>
            <DialogDescription>
              Send a message to {property.owner.name} about this property
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">{property.title}</p>
              <p className="text-xs text-muted-foreground">Rs {property.price.toLocaleString()}/month</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                placeholder="Hi, I'm interested in this property. Is it still available?"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMessageDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendMessage} className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Property</DialogTitle>
            <DialogDescription>
              Share this property with friends and family
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium">{property.title}</p>
              <p className="text-xs text-muted-foreground">{property.location}</p>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="flex-col h-auto py-4 gap-2"
                onClick={() => handleShare("copy")}
              >
                {copied ? <Check className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5" />}
                <span className="text-xs">Copy</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col h-auto py-4 gap-2"
                onClick={() => handleShare("whatsapp")}
              >
                <svg className="h-5 w-5 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span className="text-xs">WhatsApp</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col h-auto py-4 gap-2"
                onClick={() => handleShare("facebook")}
              >
                <svg className="h-5 w-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span className="text-xs">Facebook</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col h-auto py-4 gap-2"
                onClick={() => handleShare("email")}
              >
                <MessageSquare className="h-5 w-5 text-gray-600" />
                <span className="text-xs">Email</span>
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)} className="w-full">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
