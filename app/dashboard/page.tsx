"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth-context";
import apiClient from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Home,
  CreditCard,
  Clock,
  ArrowRight,
  TrendingUp,
  Star,
  MapPin,
  Sparkles,
  BedDouble,
  Bath,
  Square,
  Loader,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Property {
  id: number;
  title: string;
  address: string;
  city: string;
  rent_amount: number;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  images?: string[];
  status: string;
}

export default function DashboardPage() {
  const { t, language, isRtl } = useI18n();
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [authLoading, isAuthenticated, router]);

  // Fetch recommended properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const data = await apiClient.getProperties();
        setProperties(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch (error) {
        console.error("Failed to fetch properties:", error);
        toast.error("Failed to load properties");
      } finally {
        setIsLoadingProperties(false);
      }
    };

    if (isAuthenticated && user) {
      fetchProperties();
    }
  }, [isAuthenticated, user]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const upcomingPayments = [
    {
      id: 1,
      title: "Rent for May",
      dueDate: "2026-05-10",
      amount: 15000,
    },
    {
      id: 2,
      title: "Electricity Bill",
      dueDate: "2026-05-15",
      amount: 3000,
    },
    {
      id: 3,
      title: "Water Bill",
      dueDate: "2026-05-20",
      amount: 500,
    },
  ];

  const applicationStatus = [
    {
      id: 1,
      name: "Application 1",
      status: "Pending",
    },
    {
      id: 2,
      name: "Application 2",
      status: "Approved",
    },
    {
      id: 3,
      name: "Application 3",
      status: "Rejected",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-20 lg:pb-0"
    >
      {/* Welcome Section */}
      <motion.div variants={itemVariants}>
        <h1 className={cn(
          "text-2xl md:text-3xl font-bold text-foreground mb-1",
          isRtl && "font-urdu text-right"
        )}>
          {t.dashboard.welcome}, {user.first_name || user.username}!
        </h1>
        <p className={cn(
          "text-muted-foreground",
          isRtl && "font-urdu text-right"
        )}>
          Here&apos;s what&apos;s happening with your rental journey.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Home className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Saved Properties</p>
                <p className="text-2xl font-bold text-foreground">0</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Trust Score</p>
                <p className="text-2xl font-bold text-foreground">{user.trust_score}/5.0</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Star className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold text-foreground">{user.verified ? "Yes" : "No"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Role</p>
                <p className="text-2xl font-bold text-foreground capitalize">{user.user_type}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Recommendations */}
      <motion.div variants={itemVariants}>
        <Card className="border-border overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle className={cn(isRtl && "font-urdu")}>
                {t.dashboard.recommendations}
              </CardTitle>
            </div>
            <Link href="/dashboard/properties">
              <Button variant="ghost" size="sm" className="gap-1">
                {t.dashboard.viewAll}
                <ArrowRight className={cn("h-4 w-4", isRtl && "rotate-180")} />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoadingProperties ? (
                <div className="col-span-full text-center py-8">
                  <Loader className="h-6 w-6 animate-spin mx-auto mb-2" />
                  <p className="text-muted-foreground">Loading properties...</p>
                </div>
              ) : properties.length === 0 ? (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">No properties available at the moment.</p>
                  <Link href="/properties">
                    <Button className="mt-4">Browse All Properties</Button>
                  </Link>
                </div>
              ) : (
                properties.map((property, index) => (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="group cursor-pointer"
                  >
                    <Link href={`/properties/${property.id}`}>
                      <div className="bg-muted/30 rounded-xl overflow-hidden border border-border hover:border-primary/30 transition-colors">
                        <div className="relative h-40 overflow-hidden">
                          <img
                            src={
                              property.images?.[0] ||
                              "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop"
                            }
                            alt={property.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 right-3">
                            <Badge className="bg-primary text-primary-foreground">
                              {property.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-foreground mb-1 line-clamp-1">
                            {property.title}
                          </h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                            <MapPin className="h-3 w-3" />
                            {property.address}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                            <span className="flex items-center gap-1">
                              <BedDouble className="h-3 w-3" />
                              {property.bedrooms}
                            </span>
                            <span className="flex items-center gap-1">
                              <Bath className="h-3 w-3" />
                              {property.bathrooms}
                            </span>
                            <span className="flex items-center gap-1">
                              <Square className="h-3 w-3" />
                              {property.area_sqft} sqft
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-primary">
                              PKR {property.rent_amount.toLocaleString()}
                              <span className="text-sm font-normal text-muted-foreground">/mo</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Payments & Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Payments */}
        <motion.div variants={itemVariants}>
          <Card className="border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className={cn("flex items-center gap-2", isRtl && "font-urdu")}>
                <CreditCard className="h-5 w-5 text-primary" />
                {t.dashboard.upcomingPayments}
              </CardTitle>
              <Link href="/dashboard/payments">
                <Button variant="ghost" size="sm" className="gap-1">
                  {t.dashboard.viewAll}
                  <ArrowRight className={cn("h-4 w-4", isRtl && "rotate-180")} />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                >
                  <div>
                    <p className="font-medium text-foreground">{payment.title}</p>
                    <p className="text-sm text-muted-foreground">Due: {payment.dueDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground">
                      Rs {payment.amount.toLocaleString()}
                    </p>
                    <Button size="sm" variant="outline" className="mt-1">
                      Pay Now
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Application Status */}
        <motion.div variants={itemVariants}>
          <Card className="border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className={cn("flex items-center gap-2", isRtl && "font-urdu")}>
                <Clock className="h-5 w-5 text-primary" />
                {t.dashboard.applicationStatus}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {applicationStatus.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                >
                  <div>
                    <p className="font-medium text-foreground line-clamp-1">{app.property}</p>
                    <p className="text-sm text-muted-foreground">{app.date}</p>
                  </div>
                  <Badge
                    variant={
                      app.status === "approved"
                        ? "default"
                        : app.status === "pending"
                        ? "secondary"
                        : "destructive"
                    }
                    className={cn(
                      app.status === "approved" && "bg-success text-success-foreground"
                    )}
                  >
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
