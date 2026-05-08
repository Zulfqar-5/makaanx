"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp,
  TrendingDown,
  Users,
  Building2,
  CreditCard,
  Activity,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MessageSquare,
  UserPlus,
  DollarSign,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { toast } from "sonner"

const userGrowthData = [
  { month: "Jan", users: 8500, landlords: 1200, tenants: 7300 },
  { month: "Feb", users: 9200, landlords: 1350, tenants: 7850 },
  { month: "Mar", users: 10100, landlords: 1500, tenants: 8600 },
  { month: "Apr", users: 10800, landlords: 1620, tenants: 9180 },
  { month: "May", users: 11600, landlords: 1750, tenants: 9850 },
  { month: "Jun", users: 12847, landlords: 1890, tenants: 10957 },
]

const revenueData = [
  { month: "Jan", revenue: 1800000, transactions: 450 },
  { month: "Feb", revenue: 1950000, transactions: 485 },
  { month: "Mar", revenue: 2100000, transactions: 520 },
  { month: "Apr", revenue: 2200000, transactions: 548 },
  { month: "May", revenue: 2350000, transactions: 580 },
  { month: "Jun", revenue: 2400000, transactions: 612 },
]

const propertyData = [
  { month: "Jan", listed: 2800, rented: 420, views: 45000 },
  { month: "Feb", listed: 2950, rented: 445, views: 48500 },
  { month: "Mar", listed: 3100, rented: 478, views: 52000 },
  { month: "Apr", listed: 3200, rented: 495, views: 55000 },
  { month: "May", listed: 3350, rented: 520, views: 58500 },
  { month: "Jun", listed: 3421, rented: 545, views: 62000 },
]

const cityDistribution = [
  { name: "Lahore", value: 4500, color: "#16a34a" },
  { name: "Karachi", value: 3800, color: "#2563eb" },
  { name: "Islamabad", value: 2200, color: "#7c3aed" },
  { name: "Rawalpindi", value: 1200, color: "#ea580c" },
  { name: "Others", value: 1147, color: "#6b7280" },
]

const propertyTypeData = [
  { name: "Apartments", value: 45 },
  { name: "Houses", value: 30 },
  { name: "Studios", value: 12 },
  { name: "Commercial", value: 8 },
  { name: "Villas", value: 5 },
]

const topPerformingCities = [
  { city: "Lahore", growth: 18, properties: 1245, revenue: "PKR 8.5L" },
  { city: "Karachi", growth: 15, properties: 980, revenue: "PKR 7.2L" },
  { city: "Islamabad", growth: 22, properties: 756, revenue: "PKR 5.8L" },
  { city: "Rawalpindi", growth: 12, properties: 432, revenue: "PKR 2.4L" },
]

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("6months")

  const stats = [
    {
      title: "Total Users",
      value: "12,847",
      change: "+18%",
      trend: "up",
      icon: Users,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Active Properties",
      value: "3,421",
      change: "+12%",
      trend: "up",
      icon: Building2,
      color: "bg-emerald-500/10 text-emerald-600",
    },
    {
      title: "Monthly Revenue",
      value: "PKR 24L",
      change: "+8%",
      trend: "up",
      icon: CreditCard,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Conversion Rate",
      value: "15.9%",
      change: "-2%",
      trend: "down",
      icon: Activity,
      color: "bg-amber-500/10 text-amber-600",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Platform performance and insights</p>
        </div>
        <div className="flex gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => toast.success("Analytics report downloaded")}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <Badge
                    variant="outline"
                    className={stat.trend === "up" ? "text-emerald-600 border-emerald-500/50" : "text-red-600 border-red-500/50"}
                  >
                    {stat.trend === "up" ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {stat.change}
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">User Growth</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Growth Trends</CardTitle>
              <CardDescription>Monthly user acquisition breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-muted-foreground" />
                    <YAxis className="text-muted-foreground" />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="tenants" stackId="1" stroke="#2563eb" fill="#2563eb" fillOpacity={0.6} name="Tenants" />
                    <Area type="monotone" dataKey="landlords" stackId="1" stroke="#16a34a" fill="#16a34a" fillOpacity={0.6} name="Landlords" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10">
                    <UserPlus className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">+234</p>
                    <p className="text-sm text-muted-foreground">New Users Today</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10">
                    <Activity className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">89%</p>
                    <p className="text-sm text-muted-foreground">Active Users (30d)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-purple-500/10">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">6.8:1</p>
                    <p className="text-sm text-muted-foreground">Tenant:Landlord Ratio</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Monthly platform revenue and transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-muted-foreground" />
                    <YAxis className="text-muted-foreground" tickFormatter={(value) => `${(value / 100000).toFixed(1)}L`} />
                    <Tooltip formatter={(value: number) => `PKR ${(value / 100000).toFixed(2)}L`} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#16a34a" name="Revenue (PKR)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10">
                    <DollarSign className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">PKR 48L</p>
                    <p className="text-sm text-muted-foreground">Platform Revenue (YTD)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">3,190</p>
                    <p className="text-sm text-muted-foreground">Total Transactions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-purple-500/10">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">PKR 3,920</p>
                    <p className="text-sm text-muted-foreground">Avg. Transaction Value</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="properties" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Property Metrics</CardTitle>
              <CardDescription>Listings, rentals, and engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={propertyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-muted-foreground" />
                    <YAxis className="text-muted-foreground" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="listed" stroke="#2563eb" strokeWidth={2} name="Active Listings" />
                    <Line type="monotone" dataKey="rented" stroke="#16a34a" strokeWidth={2} name="Properties Rented" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10">
                    <Building2 className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">+89</p>
                    <p className="text-sm text-muted-foreground">New Listings Today</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10">
                    <Eye className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">62K</p>
                    <p className="text-sm text-muted-foreground">Property Views (Month)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-purple-500/10">
                    <MessageSquare className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">2,340</p>
                    <p className="text-sm text-muted-foreground">Inquiries (Month)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>User Distribution by City</CardTitle>
                <CardDescription>Geographic spread of platform users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={cityDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {cityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Cities</CardTitle>
                <CardDescription>Cities with highest growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPerformingCities.map((city, index) => (
                    <div key={city.city} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
                        <div>
                          <p className="font-medium">{city.city}</p>
                          <p className="text-sm text-muted-foreground">{city.properties} properties</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-emerald-500">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          +{city.growth}%
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">{city.revenue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Property Type Distribution</CardTitle>
              <CardDescription>Breakdown of property types on platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={propertyTypeData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-muted-foreground" />
                    <YAxis type="category" dataKey="name" className="text-muted-foreground" width={100} />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Bar dataKey="value" fill="#16a34a" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
