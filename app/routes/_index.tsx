import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { authenticate } from "../shopify.server";
import { Card, Page, Layout, Text, BlockStack, Button, ButtonGroup } from "@shopify/polaris";
import { useState } from "react";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Mock authentication for standalone testing
  if (process.env.NODE_ENV === 'development' && process.env.SHOPIFY_API_KEY === 'mock_development_key') {
    console.log('🧪 Mock authentication for standalone testing');
  } else {
    await authenticate.admin(request);
  }

  return json({
    message: "Shopify Dynamic Product Configurator",
    status: "Running",
    mode: process.env.NODE_ENV === 'development' ? "Mock Development" : "Production"
  });
};

export default function App() {
  const { message, status, mode } = useLoaderData<typeof loader>();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);

  const handleCleanupAction = async (action: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/cleanup-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      
      const result = await response.json();
      
      if (action === 'stats' && result.success) {
        setStats(result.data);
      }
      
      console.log(`${action} result:`, result);
    } catch (error) {
      console.error(`${action} error:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetMetrics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/monitoring');
      const result = await response.json();
      
      if (result.success) {
        setMetrics(result.data);
      }
    } catch (error) {
      console.error('Metrics error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">
                {message}
              </Text>
              <Text as="p">
                Status: {status} {mode && `(${mode})`}
              </Text>
              <Text as="p">
                This app enables dynamic product configuration with:
              </Text>
              <ul>
                <li>Custom dimension inputs (Boy x En)</li>
                <li>Material selection</li>
                <li>Real-time price calculation</li>
                <li>Temporary product creation</li>
                <li>Automatic cleanup after 2 hours</li>
              </ul>
            </BlockStack>
          </Card>
        </Layout.Section>
        
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text as="h3" variant="headingMd">
                🔄 Cleanup Manager Control
              </Text>
              
              <ButtonGroup>
                <Button 
                  onClick={() => handleCleanupAction('start')}
                  loading={loading}
                  variant="primary"
                >
                  Start Cleanup Service
                </Button>
                <Button 
                  onClick={() => handleCleanupAction('stop')}
                  loading={loading}
                  variant="secondary"
                >
                  Stop Cleanup Service
                </Button>
                <Button 
                  onClick={() => handleCleanupAction('cleanup-now')}
                  loading={loading}
                  variant="tertiary"
                >
                  Manual Cleanup Now
                </Button>
                <Button 
                  onClick={() => handleCleanupAction('stats')}
                  loading={loading}
                >
                  Get Stats
                </Button>
              </ButtonGroup>
              
              {stats && (
                <div style={{ 
                  backgroundColor: '#f6f6f7', 
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginTop: '1rem'
                }}>
                  <Text as="h4" variant="headingSm">📊 Cleanup Statistics</Text>
                  <ul style={{ margin: '0.5rem 0' }}>
                    <li>🟢 Active Products: {stats.totalActive}</li>
                    <li>🗑️ Expired Products: {stats.totalExpired}</li>
                    <li>⏳ Pending Cleanup: {stats.pendingCleanup}</li>
                    <li>❌ Errors (24h): {stats.errors}</li>
                  </ul>
                </div>
              )}
            </BlockStack>
          </Card>
        </Layout.Section>
        
        <Layout.Section>
          <Card>
            <BlockStack gap="300">
              <Text as="h3" variant="headingMd">
                📊 System Monitoring
              </Text>
              
              <Button 
                onClick={handleGetMetrics}
                loading={loading}
                variant="primary"
              >
                Get System Metrics
              </Button>
              
              {metrics && (
                <div style={{ 
                  backgroundColor: '#f6f6f7', 
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginTop: '1rem'
                }}>
                  <Text as="h4" variant="headingSm">
                    📈 System Health: {
                      metrics.systemHealth === 'healthy' ? '🟢 Healthy' :
                      metrics.systemHealth === 'warning' ? '🟡 Warning' : '🔴 Critical'
                    }
                  </Text>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                    <div>
                      <Text as="p"><strong>📊 Events (24h):</strong> {metrics.totalEvents}</Text>
                      <Text as="p"><strong>❌ Errors:</strong> {metrics.errorCount}</Text>
                      <Text as="p"><strong>✅ Success Rate:</strong> {metrics.successRate}%</Text>
                    </div>
                    
                    <div>
                      <Text as="h5" variant="headingXs">🔥 Top Actions:</Text>
                      <ul style={{ fontSize: '0.875rem', margin: '0.5rem 0' }}>
                        {metrics.topActions.slice(0, 5).map((action: any, index: number) => (
                          <li key={index}>{action.action}: {action.count}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  {metrics.recentErrors.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                      <Text as="h5" variant="headingXs">🚨 Recent Errors:</Text>
                      <div style={{ maxHeight: '150px', overflowY: 'auto', marginTop: '0.5rem' }}>
                        {metrics.recentErrors.slice(0, 3).map((error: any, index: number) => (
                          <div key={index} style={{ 
                            backgroundColor: '#fff', 
                            padding: '0.5rem', 
                            marginBottom: '0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.875rem'
                          }}>
                            <strong>{error.action}</strong><br/>
                            {error.error}<br/>
                            <small>{new Date(error.timestamp).toLocaleString()}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}