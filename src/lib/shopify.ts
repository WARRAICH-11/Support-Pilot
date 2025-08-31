import { shopifyApi, LATEST_API_VERSION } from '@shopify/shopify-api'
import { restResources } from '@shopify/shopify-api/rest/admin/2024-01'

// Initialize Shopify API
export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY!,
  apiSecretKey: process.env.SHOPIFY_API_SECRET!,
  scopes: [
    'read_products',
    'read_orders',
    'read_customers',
    'read_content',
    'read_themes'
  ],
  hostName: process.env.SHOPIFY_HOST!,
  apiVersion: LATEST_API_VERSION,
  isEmbeddedApp: true,
  restResources,
})

// Shopify API client for making authenticated requests
export class ShopifyClient {
  private accessToken: string
  private shopDomain: string

  constructor(accessToken: string, shopDomain: string) {
    this.accessToken = accessToken
    this.shopDomain = shopDomain
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `https://${this.shopDomain}/admin/api/2024-01/${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'X-Shopify-Access-Token': this.accessToken,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  // Fetch products with pagination
  async getProducts(limit = 250, sinceId?: string) {
    let params = `limit=${limit}`
    if (sinceId) {
      params += `&since_id=${sinceId}`
    }

    const response = await this.makeRequest(`products.json?${params}`)
    return response.products
  }

  // Fetch all products (handles pagination)
  async getAllProducts() {
    const products = []
    let sinceId: string | undefined

    do {
      const batch = await this.getProducts(250, sinceId)
      products.push(...batch)
      
      if (batch.length > 0) {
        sinceId = batch[batch.length - 1].id.toString()
      }
    } while (batch.length === 250)

    return products
  }

  // Fetch pages (for FAQs, policies, etc.)
  async getPages(limit = 250) {
    const response = await this.makeRequest(`pages.json?limit=${limit}`)
    return response.pages
  }

  // Fetch articles from blogs
  async getArticles(limit = 250) {
    const response = await this.makeRequest(`articles.json?limit=${limit}`)
    return response.articles
  }

  // Fetch order by ID (for order lookup functionality)
  async getOrder(orderId: string) {
    const response = await this.makeRequest(`orders/${orderId}.json`)
    return response.order
  }

  // Fetch shop information
  async getShop() {
    const response = await this.makeRequest('shop.json')
    return response.shop
  }

  // Search orders by customer email or order number
  async searchOrders(query: string) {
    const response = await this.makeRequest(`orders.json?query=${encodeURIComponent(query)}`)
    return response.orders
  }
}

// Helper function to create Shopify client from shop domain
export async function createShopifyClient(shopDomain: string, accessToken: string) {
  return new ShopifyClient(accessToken, shopDomain)
}
