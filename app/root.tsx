import {
  Links,
  LiveReload,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
  isRouteErrorResponse,
} from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import { AppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: "https://unpkg.com/@shopify/polaris@latest/build/esm/styles.css" },
];

export default function App() {
  return (
    <html lang="tr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <AppProvider
          i18n={{
            Polaris: {
              Common: {
                checkbox: "Onay kutusu",
              },
              Actions: {
                continue: "Devam et",
                cancel: "İptal",
                save: "Kaydet",
                delete: "Sil",
              },
            },
          }}
        >
          <Outlet />
        </AppProvider>
        <ScrollRestoration />
        <Scripts />
        <LiveReload />
      </body>
    </html>
  );
}

/**
 * Error Boundary for root-level errors
 */
export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <html lang="tr">
        <head>
          <title>{error.status} {error.statusText}</title>
          <Meta />
          <Links />
        </head>
        <body>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "2rem",
            backgroundColor: "#f8f9fa"
          }}>
            <div style={{
              maxWidth: "600px",
              background: "white",
              border: "1px solid #dee2e6",
              borderRadius: "8px",
              padding: "2rem",
              textAlign: "center"
            }}>
              <h1 style={{ color: "#dc3545", marginBottom: "1rem" }}>
                {error.status} {error.statusText}
              </h1>
              <p style={{ color: "#6c757d", marginBottom: "1.5rem" }}>
                {error.data?.message || "Bir hata oluştu"}
              </p>
              <a 
                href="/" 
                style={{
                  display: "inline-block",
                  padding: "0.5rem 1.5rem",
                  background: "#007bff",
                  color: "white",
                  textDecoration: "none",
                  borderRadius: "4px"
                }}
              >
                Ana Sayfaya Dön
              </a>
            </div>
          </div>
          <Scripts />
        </body>
      </html>
    );
  }

  const errorMessage = error instanceof Error ? error.message : "Bilinmeyen hata";
  const errorStack = error instanceof Error ? error.stack : undefined;

  return (
    <html lang="tr">
      <head>
        <title>Bir Hata Oluştu</title>
        <Meta />
        <Links />
      </head>
      <body>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "2rem",
          backgroundColor: "#f8f9fa"
        }}>
          <div style={{
            maxWidth: "800px",
            background: "white",
            border: "1px solid #dee2e6",
            borderRadius: "8px",
            padding: "2rem"
          }}>
            <h1 style={{ color: "#dc3545", marginBottom: "1rem" }}>
              ⚠️ Uygulama Hatası
            </h1>
            <p style={{ color: "#6c757d", marginBottom: "1.5rem" }}>
              Beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyip tekrar deneyin.
            </p>
            
            {process.env.NODE_ENV === "development" && (
              <details style={{
                background: "#f8f9fa",
                padding: "1rem",
                borderRadius: "4px",
                marginBottom: "1rem"
              }}>
                <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>
                  Hata Detayları
                </summary>
                <pre style={{
                  overflow: "auto",
                  fontSize: "0.875rem",
                  color: "#dc3545",
                  margin: "0.5rem 0"
                }}>
                  {errorMessage}
                </pre>
                {errorStack && (
                  <pre style={{
                    overflow: "auto",
                    fontSize: "0.75rem",
                    color: "#6c757d"
                  }}>
                    {errorStack}
                  </pre>
                )}
              </details>
            )}

            <div style={{ display: "flex", gap: "1rem" }}>
              <button 
                onClick={() => window.location.reload()}
                style={{
                  padding: "0.5rem 1.5rem",
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Sayfayı Yenile
              </button>
              <a 
                href="/"
                style={{
                  display: "inline-block",
                  padding: "0.5rem 1.5rem",
                  background: "#6c757d",
                  color: "white",
                  textDecoration: "none",
                  borderRadius: "4px"
                }}
              >
                Ana Sayfaya Dön
              </a>
            </div>
          </div>
        </div>
        <Scripts />
      </body>
    </html>
  );
}