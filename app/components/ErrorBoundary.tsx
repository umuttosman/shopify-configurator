/**
 * Error Boundary Component
 * Catches React errors and provides fallback UI
 */

import React, { Component, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("Error Boundary caught an error:", error, errorInfo);

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    this.setState({
      error,
      errorInfo,
    });

    // Log to external service (e.g., Sentry)
    this.logErrorToService(error, errorInfo);
  }

  logErrorToService(error: Error, errorInfo: React.ErrorInfo): void {
    // In production, send to error tracking service
    if (process.env.NODE_ENV === "production") {
      // Example: Sentry.captureException(error, { extra: errorInfo });
      console.error("Production error logged:", {
        error: error.toString(),
        componentStack: errorInfo.componentStack,
      });
    }
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <h2>⚠️ Bir Hata Oluştu</h2>
            <p>Üzgünüz, bir şeyler ters gitti.</p>

            {process.env.NODE_ENV === "development" && this.state.error && (
              <details className="error-details">
                <summary>Hata Detayları (Geliştirici Modu)</summary>
                <pre>{this.state.error.toString()}</pre>
                {this.state.errorInfo && (
                  <pre>{this.state.errorInfo.componentStack}</pre>
                )}
              </details>
            )}

            <div className="error-actions">
              <button onClick={this.resetError} className="btn btn-primary">
                Tekrar Dene
              </button>
              <button
                onClick={() => window.location.reload()}
                className="btn btn-secondary"
              >
                Sayfayı Yenile
              </button>
            </div>
          </div>

          <style>{`
            .error-boundary {
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 400px;
              padding: 2rem;
              background: #f8f9fa;
            }

            .error-boundary-content {
              max-width: 600px;
              background: white;
              border: 1px solid #dee2e6;
              border-radius: 8px;
              padding: 2rem;
              text-align: center;
            }

            .error-boundary-content h2 {
              color: #dc3545;
              margin-bottom: 1rem;
            }

            .error-boundary-content p {
              color: #6c757d;
              margin-bottom: 1.5rem;
            }

            .error-details {
              text-align: left;
              margin: 1.5rem 0;
              padding: 1rem;
              background: #f8f9fa;
              border: 1px solid #dee2e6;
              border-radius: 4px;
            }

            .error-details summary {
              cursor: pointer;
              font-weight: bold;
              margin-bottom: 0.5rem;
            }

            .error-details pre {
              overflow-x: auto;
              font-size: 0.875rem;
              color: #dc3545;
              margin: 0.5rem 0;
            }

            .error-actions {
              display: flex;
              gap: 1rem;
              justify-content: center;
            }

            .btn {
              padding: 0.5rem 1.5rem;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 1rem;
              transition: background-color 0.2s;
            }

            .btn-primary {
              background: #007bff;
              color: white;
            }

            .btn-primary:hover {
              background: #0056b3;
            }

            .btn-secondary {
              background: #6c757d;
              color: white;
            }

            .btn-secondary:hover {
              background: #545b62;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * API Error Fallback Component
 */
export function APIErrorFallback({
  error,
  resetError,
}: {
  error: Error;
  resetError?: () => void;
}) {
  return (
    <div className="api-error-fallback">
      <div className="icon">⚠️</div>
      <h3>API Hatası</h3>
      <p>{error.message || "Sunucu ile bağlantı kurulamadı."}</p>
      {resetError && (
        <button onClick={resetError} className="retry-button">
          Tekrar Dene
        </button>
      )}

      <style>{`
        .api-error-fallback {
          padding: 2rem;
          text-align: center;
          background: #fff3cd;
          border: 1px solid #ffc107;
          border-radius: 8px;
          margin: 1rem 0;
        }

        .api-error-fallback .icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .api-error-fallback h3 {
          color: #856404;
          margin-bottom: 0.5rem;
        }

        .api-error-fallback p {
          color: #856404;
          margin-bottom: 1rem;
        }

        .retry-button {
          background: #ffc107;
          color: #212529;
          border: none;
          padding: 0.5rem 1.5rem;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
        }

        .retry-button:hover {
          background: #e0a800;
        }
      `}</style>
    </div>
  );
}

/**
 * Loading Fallback Component
 */
export function LoadingFallback({ message = "Yükleniyor..." }: { message?: string }) {
  return (
    <div className="loading-fallback">
      <div className="spinner"></div>
      <p>{message}</p>

      <style>{`
        .loading-fallback {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .loading-fallback p {
          margin-top: 1rem;
          color: #6c757d;
        }
      `}</style>
    </div>
  );
}
