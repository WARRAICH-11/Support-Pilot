import { NextRequest, NextResponse } from 'next/server'
import { AIService } from '@/lib/ai'
import { supabaseAdmin } from '@/lib/supabase'

const aiService = new AIService()

export async function POST(request: NextRequest) {
  try {
    const { query, shopId } = await request.json()

    if (!query || !shopId) {
      return NextResponse.json(
        { error: 'Missing query or shopId' },
        { status: 400 }
      )
    }

    // Validate shop exists and is active
    const { data: shop, error: shopError } = await supabaseAdmin
      .from('shops')
      .select('*')
      .eq('id', shopId)
      .eq('is_active', true)
      .single()

    if (shopError || !shop) {
      return NextResponse.json(
        { error: 'Shop not found or inactive' },
        { status: 404 }
      )
    }

    // Search for relevant context
    const searchResults = await aiService.searchDocuments(shopId, query, 5)

    if (searchResults.length === 0) {
      return NextResponse.json({
        response: "I don't have specific information about that. Please contact customer support for assistance.",
        sources: []
      })
    }

    // Generate response using LLM
    const { response, tokenUsage } = await aiService.generateResponse(
      query,
      searchResults,
      shopId
    )

    return NextResponse.json({
      response,
      sources: searchResults.map(result => ({
        id: result.id,
        content: result.content.substring(0, 200) + '...',
        metadata: result.metadata
      })),
      tokenUsage
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
