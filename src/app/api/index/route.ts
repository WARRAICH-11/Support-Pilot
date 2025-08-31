import { NextRequest, NextResponse } from 'next/server'
import { AIService } from '@/lib/ai'
import { createShopifyClient } from '@/lib/shopify'
import { supabaseAdmin } from '@/lib/supabase'

const aiService = new AIService()

export async function POST(request: NextRequest) {
  try {
    const { shopId } = await request.json()

    if (!shopId) {
      return NextResponse.json(
        { error: 'Missing shopId' },
        { status: 400 }
      )
    }

    // Get shop data
    const { data: shop, error: shopError } = await supabaseAdmin
      .from('shops')
      .select('*')
      .eq('id', shopId)
      .single()

    if (shopError || !shop) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      )
    }

    // Create Shopify client
    const shopifyClient = await createShopifyClient(
      shop.shop_domain,
      shop.access_token
    )

    const documents: any[] = []

    try {
      // Fetch and process products
      console.log(`Indexing products for shop: ${shop.shop_domain}`)
      const products = await shopifyClient.getAllProducts()
      
      for (const product of products) {
        const productChunks = aiService.processProductData(product)
        documents.push(...productChunks)
      }

      // Fetch and process pages (FAQs, policies, etc.)
      console.log(`Indexing pages for shop: ${shop.shop_domain}`)
      const pages = await shopifyClient.getPages()
      
      for (const page of pages) {
        const pageChunks = aiService.processPageData(page)
        documents.push(...pageChunks)
      }

      // Fetch and process articles from blogs
      console.log(`Indexing articles for shop: ${shop.shop_domain}`)
      const articles = await shopifyClient.getArticles()
      
      for (const article of articles) {
        const articleChunks = aiService.processPageData(article) // Reuse page processing
        documents.push(...articleChunks)
      }

      // Store all documents in vector database
      if (documents.length > 0) {
        console.log(`Storing ${documents.length} documents for shop: ${shop.shop_domain}`)
        await aiService.storeDocuments(shopId, documents)
      }

      // Update shop's last indexed timestamp
      await supabaseAdmin
        .from('shops')
        .update({ 
          updated_at: new Date().toISOString(),
          // Add a metadata field to track indexing status
          metadata: { last_indexed: new Date().toISOString(), document_count: documents.length }
        })
        .eq('id', shopId)

      return NextResponse.json({
        success: true,
        documentsIndexed: documents.length,
        message: `Successfully indexed ${documents.length} documents`
      })

    } catch (shopifyError) {
      console.error('Shopify API error:', shopifyError)
      return NextResponse.json(
        { error: 'Failed to fetch data from Shopify' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Indexing error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
