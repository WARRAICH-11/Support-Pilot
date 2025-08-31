# SupportPilot - AI Support Agent for Shopify

SupportPilot is a comprehensive AI-powered support agent for Shopify stores that reduces support ticket volume by 30%+ through intelligent, context-aware customer assistance.

> **Note**: This repository is intentionally configured without environment credentials. To use this application, you'll need to add your own credentials to the `.env.local` file. See the [Environment Setup](#environment-setup) section for details.

## 🚀 Features

- **One-Click Installation**: Install via Shopify App Store with zero technical setup
- **Advanced RAG System**: Hybrid retrieval combining vector and keyword search for accurate answers
- **Real-time Order Lookup**: Customers can check order status and tracking information
- **24/7 Availability**: Instant responses around the clock
- **Analytics Dashboard**: Track performance, queries answered, and ROI metrics
- **Customizable Widget**: Branded chat widget that matches your store's design
- **Automatic Data Indexing**: Regularly syncs product and policy information

## 🏗️ Architecture

### Frontend
- **Admin Dashboard**: Next.js 14 with TypeScript and Shadcn/UI
- **Embeddable Widget**: Lightweight Web Component built with Lit
- **Responsive Design**: Mobile-first approach with modern UI/UX

### Backend
- **API Layer**: Next.js API Routes with TypeScript
- **Database**: Supabase with PostgreSQL and pgvector for vector storage
- **AI Pipeline**: OpenAI GPT-4 with text-embedding-ada-002 embeddings
- **Shopify Integration**: OAuth 2.0 with Admin API access

### AI & RAG Pipeline
1. **Data Chunking**: Intelligent text segmentation for optimal retrieval
2. **Hybrid Retrieval**: Combines vector similarity and keyword search
3. **Re-ranking**: Cross-encoder model for result optimization
4. **Context-Aware Generation**: LLM responses based on retrieved context

## 📋 Prerequisites

- Node.js 18+ and npm
- Shopify Partner Account
- Supabase Account
- OpenAI API Key
- Stripe Account (for billing)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/WARRAICH-11/support-pilot.git
cd support-pilot
```

### 2. Install Dependencies
```bash
# Install main app dependencies
npm install

# Install widget dependencies
cd widget 
 npm install 
 cd ..
```

### 3. Environment Setup
```bash
# Copy environment template
cp env.example .env.local

# Fill in your environment variables
nano .env.local
```

Required environment variables:
```env
# Shopify App Configuration
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
SHOPIFY_HOST=your_app_host.com
NEXT_PUBLIC_APP_URL=https://your_app_host.com

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Stripe Configuration (for billing)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### 4. Database Setup
```bash
# Apply database migrations
npm run db:push

# Generate TypeScript types
npm run db:generate
```

### 5. Build Widget
```bash
# Build the embeddable widget
npm run widget:build
```

### 6. Start Development Server
```bash
npm run dev
```

## 🚀 Deployment

### Vercel Deployment
1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy with `npm run build`

### Shopify App Setup
1. Create a new app in Shopify Partner Dashboard
2. Configure OAuth redirect URLs
3. Set up webhook endpoints
4. Submit for app store review

## 📊 Usage

### For Store Owners

1. **Install from Shopify App Store**
   - Search for "SupportPilot" in the Shopify App Store
   - Click "Add App" and authorize access
   - Complete one-time setup

2. **Configure Widget**
   - Customize colors and branding
   - Set welcome messages
   - Configure business hours

3. **Monitor Performance**
   - View analytics dashboard
   - Track query success rates
   - Monitor response times

### For Developers

#### API Endpoints

**Chat API**
```typescript
POST /api/chat
{
  "query": "Do you have this shirt in blue?",
  "shopId": "shop-uuid"
}
```

**Indexing API**
```typescript
POST /api/index
{
  "shopId": "shop-uuid"
}
```

**Shopify OAuth**
```
GET /api/shopify/auth?shop=your-store.myshopify.com
```

#### Widget Integration

Add the widget to any Shopify store:
```html
<script 
  src="https://your-domain.com/widget.js" 
  data-shop-id="your-shop-id"
  data-theme="default">
</script>
```

## 🔧 Configuration

### Widget Customization
```javascript
// Widget configuration options
const widgetConfig = {
  theme: 'default' | 'dark' | 'custom',
  position: 'bottom-right' | 'bottom-left',
  colors: {
    primary: '#0ea5e9',
    secondary: '#f8fafc'
  },
  welcomeMessage: 'Hi! How can I help you today?'
}
```

### AI Model Configuration
```typescript
// AI service configuration
const aiConfig = {
  embeddingModel: 'text-embedding-ada-002',
  llmModel: 'gpt-4-turbo-preview',
  maxTokens: 500,
  temperature: 0.7
}
```

## 📈 Analytics & Monitoring

### Key Metrics
- **Query Success Rate**: Percentage of successful responses
- **Average Response Time**: Target <3.5 seconds
- **Tickets Deflected**: Estimated support tickets prevented
- **Token Usage**: Cost tracking for billing

### Dashboard Features
- Real-time query monitoring
- Performance analytics
- Cost tracking
- Error rate monitoring

## 🔒 Security

- **OAuth 2.0**: Secure Shopify authentication
- **Row Level Security**: Database-level access control
- **API Rate Limiting**: Prevent abuse
- **Data Encryption**: All sensitive data encrypted
- **CORS Protection**: Cross-origin request security

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

## 📝 API Documentation

### Authentication
All API requests require proper authentication via Shopify OAuth or API keys.

### Rate Limits
- Chat API: 100 requests/minute per shop
- Indexing API: 10 requests/hour per shop

### Error Handling
```typescript
interface APIError {
  error: string;
  message: string;
  code: number;
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.supportpilot.com](https://docs.supportpilot.com)
- **Email**: support@supportpilot.com
- **Discord**: [Join our community](https://discord.gg/supportpilot)

## 🗺️ Roadmap

### Phase 1: MVP (Current)
- ✅ Basic RAG implementation
- ✅ Shopify OAuth integration
- ✅ Embeddable widget
- ✅ Analytics dashboard

### Phase 2: Enhanced Features
- 🔄 Advanced re-ranking
- 🔄 Multi-language support
- 🔄 Custom training data
- 🔄 Advanced analytics

### Phase 3: Enterprise Features
- 📋 White-label solutions
- 📋 Advanced integrations
- 📋 Custom AI models
- 📋 Enterprise support

---

Built with ❤️ for Shopify store owners
