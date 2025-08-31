import { NextRequest, NextResponse } from 'next/server'
import { shopify } from '@/lib/shopify'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const shop = searchParams.get('shop')
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  if (!shop) {
    return NextResponse.json({ error: 'Missing shop parameter' }, { status: 400 })
  }

  try {
    if (code && state) {
      // Handle OAuth callback
      const session = await shopify.auth.callback({
        rawRequest: request,
      })

      if (session?.accessToken) {
        // Store shop data in database
        const { error } = await supabaseAdmin
          .from('shops')
          .upsert({
            shop_domain: shop,
            access_token: session.accessToken,
            is_active: true,
            plan: 'free', // Default plan
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'shop_domain'
          })

        if (error) {
          console.error('Failed to store shop data:', error)
          return NextResponse.json({ error: 'Failed to complete installation' }, { status: 500 })
        }

        // Redirect to app dashboard
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?shop=${shop}`)
      }
    } else {
      // Initiate OAuth flow
      const authRoute = await shopify.auth.begin({
        shop,
        callbackPath: '/api/shopify/auth',
        isOnline: false,
      })

      return NextResponse.redirect(authRoute.url)
    }
  } catch (error) {
    console.error('Shopify auth error:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 })
  }
}
