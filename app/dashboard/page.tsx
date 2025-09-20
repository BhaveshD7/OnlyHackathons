"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"
import {
  Shield,
  MessageCircle,
  Users,
  Settings,
  Plus,
  Edit,
  Trash2,
  Phone,
  Truck,
  Flame,
  CloudRain,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Globe,
  LogOut,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import AuthGuard from "@/components/auth-guard"

interface SOSActivity {
  id: string
  type: "Police" | "Medical" | "Fire" | "Natural Disaster"
  timestamp: Date
  location: string
  status: "completed" | "active" | "cancelled"
  severity: "low" | "medium" | "critical"
  description: string
}

interface FamilyContact {
  id: string
  name: string
  relationship: string
  phone: string
  email: string
  isPrimary: boolean
}

interface User {
  id: string
  name: string
  email: string
}

function DashboardContent() {
  const [user, setUser] = useState<User | null>(null)
  const [language, setLanguage] = useState("en")
  const [isAddContactOpen, setIsAddContactOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<FamilyContact | null>(null)
  const [newContact, setNewContact] = useState({
    name: "",
    relationship: "",
    phone: "",
    email: "",
    isPrimary: false,
  })
  const [familyContacts, setFamilyContacts] = useState<FamilyContact[]>([])
  const [sosActivities, setSOSActivities] = useState<SOSActivity[]>([])
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("sosmate_user")
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("sosmate_user")
    router.push("/")
  }

  const getServiceIcon = (type: string) => {
    switch (type) {
      case "Police":
        return <Phone className="h-4 w-4 text-blue-600" />
      case "Medical":
        return <Truck className="h-4 w-4 text-green-600" />
      case "Fire":
        return <Flame className="h-4 w-4 text-red-600" />
      case "Natural Disaster":
        return <CloudRain className="h-4 w-4 text-orange-600" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        )
      case "active":
        return (
          <Badge variant="destructive">
            <Clock className="h-3 w-3 mr-1" />
            Active
          </Badge>
        )
      case "cancelled":
        return <Badge variant="outline">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>
      case "medium":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            Medium
          </Badge>
        )
      case "low":
        return <Badge variant="outline">Low</Badge>
      default:
        return <Badge variant="outline">{severity}</Badge>
    }
  }

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast({
        title: "Error",
        description: "Name and phone number are required.",
        variant: "destructive",
      })
      return
    }

    const contact: FamilyContact = {
      id: Date.now().toString(),
      ...newContact,
    }

    setFamilyContacts((prev) => [...prev, contact])
    setNewContact({ name: "", relationship: "", phone: "", email: "", isPrimary: false })
    setIsAddContactOpen(false)

    toast({
      title: "Contact Added",
      description: `${contact.name} has been added to your emergency contacts.`,
    })
  }

  const handleDeleteContact = (id: string) => {
    setFamilyContacts((prev) => prev.filter((contact) => contact.id !== id))
    toast({
      title: "Contact Removed",
      description: "Emergency contact has been removed.",
    })
  }

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    toast({
      title: "Language Changed",
      description: `Interface language changed to ${newLanguage === "en" ? "English" : "Hindi"}.`,
    })
  }

  const translations = {
    en: {
      dashboard: "Dashboard",
      emergencyChat: "Emergency Chat",
      recentActivity: "Recent SOS Activity",
      familyContacts: "Family Contacts",
      settings: "Settings",
      addContact: "Add Contact",
      language: "Language",
      viewAll: "View All",
      welcome: "Welcome back",
    },
    hi: {
      dashboard: "डैशबोर्ड",
      emergencyChat: "आपातकालीन चैट",
      recentActivity: "हाल की SOS गतिविधि",
      familyContacts: "पारिवारिक संपर्क",
      settings: "सेटिंग्स",
      addContact: "संपर्क जोड़ें",
      language: "भाषा",
      viewAll: "सभी देखें",
      welcome: "वापसी पर स्वागत है",
    },
  }

  const t = translations[language as keyof typeof translations]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-foreground">SOSmate</span>
            </Link>
            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-sm text-muted-foreground">
                  {t.welcome}, {user.name}
                </span>
              )}
              <Button asChild>
                <Link href="/chat">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  {t.emergencyChat}
                </Link>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t.dashboard}</h1>
          <p className="text-muted-foreground">
            Manage your emergency contacts, view activity history, and configure settings.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent SOS Activity */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  <span>{t.recentActivity}</span>
                </CardTitle>
                <Button variant="outline" size="sm">
                  {t.viewAll}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sosActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        {getServiceIcon(activity.type)}
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium">{activity.type}</span>
                            {getSeverityBadge(activity.severity)}
                          </div>
                          <p className="text-sm text-muted-foreground">{activity.description}</p>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>
                                {activity.timestamp.toLocaleDateString()} at{" "}
                                {activity.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <MapPin className="h-3 w-3" />
                              <span>{activity.location}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>{getStatusBadge(activity.status)}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Family Contacts */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-primary" />
                  <span>{t.familyContacts}</span>
                </CardTitle>
                <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      {t.addContact}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Emergency Contact</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          value={newContact.name}
                          onChange={(e) => setNewContact((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="Enter full name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="relationship">Relationship</Label>
                        <Input
                          id="relationship"
                          value={newContact.relationship}
                          onChange={(e) => setNewContact((prev) => ({ ...prev, relationship: e.target.value }))}
                          placeholder="e.g., Spouse, Parent, Doctor"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          value={newContact.phone}
                          onChange={(e) => setNewContact((prev) => ({ ...prev, phone: e.target.value }))}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newContact.email}
                          onChange={(e) => setNewContact((prev) => ({ ...prev, email: e.target.value }))}
                          placeholder="email@example.com"
                        />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setIsAddContactOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddContact}>Add Contact</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Relationship</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {familyContacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell className="font-medium">{contact.name}</TableCell>
                        <TableCell>{contact.relationship}</TableCell>
                        <TableCell>{contact.phone}</TableCell>
                        <TableCell>{contact.isPrimary && <Badge variant="secondary">Primary</Badge>}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteContact(contact.id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full">
                  <Link href="/chat">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Start Emergency Chat
                  </Link>
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  <Users className="mr-2 h-4 w-4" />
                  Test Family Alerts
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  <MapPin className="mr-2 h-4 w-4" />
                  Update Location
                </Button>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>{t.settings}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="language" className="flex items-center space-x-2 mb-2">
                    <Globe className="h-4 w-4" />
                    <span>{t.language}</span>
                  </Label>
                  <Select value={language} onValueChange={handleLanguageChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-4 border-t border-border">
                  <h4 className="font-medium mb-2">Emergency Preferences</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Auto-location sharing</span>
                      <Badge variant="secondary">Enabled</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Family notifications</span>
                      <Badge variant="secondary">Enabled</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Voice alerts</span>
                      <Badge variant="outline">Disabled</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Emergency Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total SOS Alerts</span>
                    <span className="font-semibold">3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Average Response Time</span>
                    <span className="font-semibold">4.2 min</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Family Contacts</span>
                    <span className="font-semibold">{familyContacts.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Last Activity</span>
                    <span className="font-semibold">6 days ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}
