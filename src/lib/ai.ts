import OpenAI from 'openai'
import { supabaseAdmin } from './supabase'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Embedding model configuration
const EMBEDDING_MODEL = 'text-embedding-ada-002'
const LLM_MODEL = 'gpt-4-turbo-preview'

export interface DocumentChunk {
  id: string
  content: string
  metadata: {
    source: string
    product_id?: string
    url?: string
    type: 'product' | 'page' | 'article'
    [key: string]: any
  }
}

export interface SearchResult {
  id: string
  content: string
  metadata: any
  score: number
}

export class AIService {
  // Generate embeddings for text content
  async generateEmbedding(text: string): Promise<number[]> {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    })
    
    return response.data[0].embedding
  }

  // Chunk text content for better retrieval
  chunkText(text: string, maxChunkSize: number = 1000): string[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
    const chunks: string[] = []
    let currentChunk = ''

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim())
        currentChunk = sentence
      } else {
        currentChunk += (currentChunk ? '. ' : '') + sentence
      }
    }

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim())
    }

    return chunks
  }

  // Store documents in vector database
  async storeDocuments(shopId: string, documents: DocumentChunk[]): Promise<void> {
    const embeddings = await Promise.all(
      documents.map(doc => this.generateEmbedding(doc.content))
    )

    const records = documents.map((doc, index) => ({
      shop_id: shopId,
      content: doc.content,
      embedding: embeddings[index],
      metadata: doc.metadata,
      source: doc.metadata.source,
    }))

    // Delete existing documents for this shop
    await supabaseAdmin
      .from('documents')
      .delete()
      .eq('shop_id', shopId)

    // Insert new documents
    const { error } = await supabaseAdmin
      .from('documents')
      .insert(records)

    if (error) {
      throw new Error(`Failed to store documents: ${error.message}`)
    }
  }

  // Hybrid search: Vector + Keyword
  async searchDocuments(shopId: string, query: string, limit: number = 20): Promise<SearchResult[]> {
    // Generate query embedding
    const queryEmbedding = await this.generateEmbedding(query)

    // Vector search
    const { data: vectorResults, error: vectorError } = await supabaseAdmin.rpc(
      'match_documents',
      {
        query_embedding: queryEmbedding,
        match_threshold: 0.7,
        match_count: limit,
        shop_id: shopId
      }
    )

    if (vectorError) {
      throw new Error(`Vector search failed: ${vectorError.message}`)
    }

    // Keyword search (BM25-like using full-text search)
    const { data: keywordResults, error: keywordError } = await supabaseAdmin
      .from('documents')
      .select('id, content, metadata')
      .eq('shop_id', shopId)
      .textSearch('content', query)
      .limit(limit)

    if (keywordError) {
      throw new Error(`Keyword search failed: ${keywordError.message}`)
    }

    // Combine and rank results using Reciprocal Rank Fusion
    const combinedResults = this.combineSearchResults(
      vectorResults || [],
      keywordResults || [],
      limit
    )

    return combinedResults
  }

  // Combine vector and keyword search results
  private combineSearchResults(
    vectorResults: any[],
    keywordResults: any[],
    limit: number
  ): SearchResult[] {
    const scores = new Map<string, { content: string; metadata: any; score: number }>()

    // Process vector results
    vectorResults.forEach((result, index) => {
      const score = 1 / (index + 1) // Reciprocal rank
      scores.set(result.id, {
        content: result.content,
        metadata: result.metadata,
        score: score
      })
    })

    // Process keyword results
    keywordResults.forEach((result, index) => {
      const score = 1 / (index + 1) // Reciprocal rank
      const existing = scores.get(result.id)
      
      if (existing) {
        existing.score += score
      } else {
        scores.set(result.id, {
          content: result.content,
          metadata: result.metadata,
          score: score
        })
      }
    })

    // Sort by combined score and return top results
    return Array.from(scores.entries())
      .map(([id, data]) => ({
        id,
        content: data.content,
        metadata: data.metadata,
        score: data.score
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
  }

  // Generate response using LLM
  async generateResponse(
    query: string,
    context: SearchResult[],
    shopId: string
  ): Promise<{ response: string; tokenUsage: number }> {
    const contextText = context
      .map(result => result.content)
      .join('\n\n')

    const systemPrompt = `You are a helpful customer support assistant for a Shopify store. 
    Answer questions based ONLY on the provided context. If the information is not in the context, 
    politely say you don't have that information and suggest contacting customer support.
    
    Context:
    ${contextText}
    
    Instructions:
    - Answer questions accurately based on the context provided
    - Be helpful and professional
    - If asked about order status, explain that customers can provide their order number for lookup
    - If you don't know something, say "I don't have that information" rather than guessing
    - Keep responses concise but informative`

    const startTime = Date.now()
    
    const completion = await openai.chat.completions.create({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      max_tokens: 500,
      temperature: 0.7,
    })

    const response = completion.choices[0]?.message?.content || 'I apologize, but I cannot provide an answer at this time.'
    const tokenUsage = completion.usage?.total_tokens || 0
    const responseTime = Date.now() - startTime

    // Log the query for analytics
    await this.logQuery(shopId, query, context.map(c => c.id), LLM_MODEL, tokenUsage, responseTime, response)

    return { response, tokenUsage }
  }

  // Log query for analytics and billing
  private async logQuery(
    shopId: string,
    query: string,
    contextIds: string[],
    llmUsed: string,
    tokenUsage: number,
    responseTime: number,
    response: string
  ): Promise<void> {
    const { error } = await supabaseAdmin
      .from('query_logs')
      .insert({
        shop_id: shopId,
        query,
        retrieved_context_ids: contextIds,
        llm_used: llmUsed,
        token_usage: tokenUsage,
        response_latency: responseTime,
        final_response: response,
      })

    if (error) {
      console.error('Failed to log query:', error)
    }
  }

  // Process product data for indexing
  processProductData(product: any): DocumentChunk[] {
    const chunks: DocumentChunk[] = []
    
    // Product title and description
    if (product.title) {
      chunks.push({
        id: `product_${product.id}_title`,
        content: `Product: ${product.title}. ${product.body_html || ''}`,
        metadata: {
          source: 'product',
          product_id: product.id,
          type: 'product',
          title: product.title,
          handle: product.handle,
        }
      })
    }

    // Product variants
    if (product.variants && product.variants.length > 0) {
      const variantInfo = product.variants.map((variant: any) => 
        `${variant.title}: ${variant.price} ${variant.available ? '(In Stock)' : '(Out of Stock)'}`
      ).join(', ')
      
      chunks.push({
        id: `product_${product.id}_variants`,
        content: `Product variants for ${product.title}: ${variantInfo}`,
        metadata: {
          source: 'product_variants',
          product_id: product.id,
          type: 'product',
          title: product.title,
        }
      })
    }

    return chunks
  }

  // Process page data for indexing
  processPageData(page: any): DocumentChunk[] {
    return [{
      id: `page_${page.id}`,
      content: `${page.title}: ${page.body}`,
      metadata: {
        source: 'page',
        page_id: page.id,
        type: 'page',
        title: page.title,
        handle: page.handle,
      }
    }]
  }
}
