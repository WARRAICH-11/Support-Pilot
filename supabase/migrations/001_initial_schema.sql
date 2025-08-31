-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create shops table
CREATE TABLE shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_domain TEXT UNIQUE NOT NULL,
    access_token TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    plan TEXT DEFAULT 'free',
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create documents table for vector storage
CREATE TABLE documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    embedding vector(1536), -- OpenAI ada-002 embedding dimension
    metadata JSONB DEFAULT '{}'::jsonb,
    source TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create query_logs table for analytics and billing
CREATE TABLE query_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    retrieved_context_ids TEXT[] DEFAULT '{}',
    llm_used TEXT NOT NULL,
    token_usage INTEGER NOT NULL,
    response_latency INTEGER NOT NULL, -- in milliseconds
    final_response TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_shops_domain ON shops(shop_domain);
CREATE INDEX idx_shops_active ON shops(is_active);
CREATE INDEX idx_documents_shop_id ON documents(shop_id);
CREATE INDEX idx_documents_source ON documents(source);
CREATE INDEX idx_query_logs_shop_id ON query_logs(shop_id);
CREATE INDEX idx_query_logs_created_at ON query_logs(created_at);

-- Create HNSW index for vector similarity search
CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops);

-- Create full-text search index on documents content
CREATE INDEX idx_documents_content_fts ON documents USING gin(to_tsvector('english', content));

-- Create function for vector similarity search
CREATE OR REPLACE FUNCTION match_documents(
    query_embedding vector(1536),
    match_threshold float,
    match_count int,
    shop_id uuid
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        documents.id,
        documents.content,
        documents.metadata,
        1 - (documents.embedding <=> query_embedding) AS similarity
    FROM documents
    WHERE documents.shop_id = match_documents.shop_id
        AND 1 - (documents.embedding <=> query_embedding) > match_threshold
    ORDER BY documents.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for shops table
CREATE TRIGGER update_shops_updated_at 
    BEFORE UPDATE ON shops 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create RLS (Row Level Security) policies
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE query_logs ENABLE ROW LEVEL SECURITY;

-- Policy for shops (admin access only)
CREATE POLICY "Admin access to shops" ON shops
    FOR ALL USING (true);

-- Policy for documents (shop-specific access)
CREATE POLICY "Shop access to documents" ON documents
    FOR ALL USING (shop_id = current_setting('app.shop_id')::uuid);

-- Policy for query_logs (shop-specific access)
CREATE POLICY "Shop access to query_logs" ON query_logs
    FOR ALL USING (shop_id = current_setting('app.shop_id')::uuid);
