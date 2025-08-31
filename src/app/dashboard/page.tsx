'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  MessageCircle, 
  BarChart3, 
  Settings, 
  RefreshCw,
  Users,
  Clock,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface DashboardStats {
  totalQueries: number
  successfulQueries: number
  averageResponseTime: number
  lastIndexed: string
  documentCount: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isIndexing, setIsIndexing] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      // In a real app, this would fetch from your API
      // For now, using mock data
      const mockStats: DashboardStats = {
        totalQueries: 1247,
        successfulQueries: 1189,
        averageResponseTime: 2.3,
        lastIndexed: new Date().toISOString(),
        documentCount: 156
      }
      
      setStats(mockStats)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dashboard stats",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleIndexData = async () => {
    setIsIndexing(true)
    try {
      // In a real app, this would call your indexing API
      await new Promise(resolve => setTimeout(resolve, 3000)) // Simulate API call
      
      toast({
        title: "Success",
        description: "Data indexed successfully!",
      })
      
      fetchDashboardStats() // Refresh stats
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to index data",
        variant: "destructive",
      })
    } finally {
      setIsIndexing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            SupportPilot Dashboard
          </h1>
          <p className="text-gray-600">
            Monitor your AI support agent's performance and manage settings
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
              <MessageCircle className="h-4 w-4 text-support-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalQueries.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats ? Math.round((stats.successfulQueries / stats.totalQueries) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.successfulQueries.toLocaleString()} successful
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.averageResponseTime}s</div>
              <p className="text-xs text-muted-foreground">
                Target: &lt;3.5s
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documents Indexed</CardTitle>
              <BarChart3 className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.documentCount}</div>
              <p className="text-xs text-muted-foreground">
                Products, pages, articles
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Data Indexing
              </CardTitle>
              <CardDescription>
                Update your AI's knowledge base with the latest product and policy information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last indexed:</span>
                  <span className="text-sm font-medium">
                    {stats?.lastIndexed ? new Date(stats.lastIndexed).toLocaleDateString() : 'Never'}
                  </span>
                </div>
                <Button 
                  onClick={handleIndexData}
                  disabled={isIndexing}
                  className="w-full"
                >
                  {isIndexing ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Indexing...
                    </>
                  ) : (
                    'Index Data Now'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Widget Settings
              </CardTitle>
              <CardDescription>
                Customize your support widget's appearance and behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Widget Status:</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Active
                  </Badge>
                </div>
                <Button variant="outline" className="w-full">
                  Configure Widget
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest customer interactions with your AI support agent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  id: 1,
                  query: "Do you have this shirt in blue size L?",
                  response: "Yes, we have the blue shirt in size L in stock!",
                  timestamp: "2 minutes ago",
                  success: true
                },
                {
                  id: 2,
                  query: "What is your return policy?",
                  response: "Our return policy allows returns within 30 days...",
                  timestamp: "5 minutes ago",
                  success: true
                },
                {
                  id: 3,
                  query: "Where is my order #12345?",
                  response: "I don't have access to order tracking information...",
                  timestamp: "8 minutes ago",
                  success: false
                }
              ].map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className={`w-2 h-2 rounded-full mt-2 ${activity.success ? 'bg-green-500' : 'bg-red-500'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.query}</p>
                    <p className="text-sm text-gray-600 mt-1">{activity.response}</p>
                    <p className="text-xs text-gray-500 mt-2">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
