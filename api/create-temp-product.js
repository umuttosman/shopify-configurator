// Vercel Serverless Function
module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Shopify-Shop-Domain');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { config, price } = req.body;
    
    console.log('📦 Creating temp product:', config, price);
    
    // Mock product creation (Shopify API'ye bağlanmadık henüz)
    const productData = {
      success: true,
      data: {
        productId: `gid://shopify/Product/${Date.now()}`,
        variantId: `gid://shopify/ProductVariant/${Date.now()}`,
        title: `Çerçeve ${config.boy}×${config.en} - ${config.materyal}`,
        price: price.totalPrice,
        expiresAt: new Date(Date.now() + 7200000).toISOString(),
        tempProductId: `temp_${Date.now()}`
      }
    };
    
    return res.status(200).json(productData);
    
  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};
