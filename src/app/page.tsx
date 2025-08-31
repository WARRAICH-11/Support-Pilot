import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MessageCircle, 
  Zap, 
  Shield, 
  BarChart3, 
  Clock, 
  Users,
  CheckCircle,
  ArrowRight
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-support-50 to-support-100 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-4">
              🚀 Now Available on Shopify App Store
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              AI Support Agent that{' '}
              <span className="text-support-600">Actually Works</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Reduce support tickets by 30%+ with an intelligent chat widget that answers product questions, 
              handles order lookups, and provides instant 24/7 customer support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-support-600 hover:bg-support-700">
                <MessageCircle className="mr-2 h-5 w-5" />
                Install on Shopify
              </Button>
              <Button variant="outline" size="lg">
                <ArrowRight className="mr-2 h-5 w-5" />
                View Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why SupportPilot?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built specifically for Shopify stores with advanced AI that learns from your actual data
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>One-Click Setup</CardTitle>
                <CardDescription>
                  Install via Shopify App Store and get set up in minutes. No technical knowledge required.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>Accurate Answers</CardTitle>
                <CardDescription>
                  Advanced RAG system ensures answers are based on your actual product data and policies.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>24/7 Availability</CardTitle>
                <CardDescription>
                  Never miss a customer question. Instant responses around the clock.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>Order Lookup</CardTitle>
                <CardDescription>
                  Customers can check order status, tracking, and shipping details instantly.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>
                  Track queries answered, tickets deflected, and measure your ROI.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-support-100 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="h-6 w-6 text-support-600" />
                </div>
                <CardTitle>Branded Experience</CardTitle>
                <CardDescription>
                  Customizable widget that matches your store's design and branding.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-900 py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-support-400 mb-2">30%+</div>
              <div className="text-gray-300">Reduction in Support Tickets</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-support-400 mb-2">24/7</div>
              <div className="text-gray-300">Customer Support Availability</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-support-400 mb-2">95%+</div>
              <div className="text-gray-300">Answer Accuracy Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Customer Support?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of Shopify stores already using SupportPilot to provide better customer service.
          </p>
          <Button size="lg" className="bg-support-600 hover:bg-support-700">
            <MessageCircle className="mr-2 h-5 w-5" />
            Get Started Today
          </Button>
        </div>
      </section>
    </div>
  )
}
