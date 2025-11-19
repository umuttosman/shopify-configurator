import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface LogMetrics {
  totalEvents: number;
  errorCount: number;
  successRate: number;
  topActions: Array<{ action: string; count: number }>;
  recentErrors: Array<{
    id: string;
    action: string;
    error: string;
    timestamp: string;
  }>;
  systemHealth: 'healthy' | 'warning' | 'critical';
}

export class ProductionLogger {
  
  /**
   * Log any application event with structured data
   */
  static async logEvent(
    action: string, 
    details: any, 
    level: 'info' | 'warning' | 'error' = 'info',
    productId?: string
  ): Promise<void> {
    try {
      await prisma.activityLog.create({
        data: {
          action: `${level}_${action}`,
          productId,
          details: JSON.stringify({
            ...details,
            level,
            timestamp: new Date().toISOString(),
            userAgent: details.userAgent || 'system',
            ip: details.ip || 'localhost'
          }),
          createdAt: new Date()
        }
      });

      // Console log for development
      const logSymbol = level === 'error' ? '❌' : level === 'warning' ? '⚠️' : '✅';
      console.log(`${logSymbol} [${level.toUpperCase()}] ${action}:`, details);

      // Check for alarm conditions
      if (level === 'error') {
        await this.checkAlarmConditions(action, details);
      }

    } catch (error) {
      // Fallback to console if database logging fails
      console.error('📝 Failed to log event to database:', error);
      console.log(`${action}:`, details);
    }
  }

  /**
   * Log price calculation events
   */
  static async logPriceCalculation(config: any, result: any, duration: number): Promise<void> {
    await this.logEvent('price_calculated', {
      config,
      result: {
        totalPrice: result.totalPrice,
        area: result.breakdown.area,
        coefficient: result.breakdown.coefficient
      },
      calculationDuration: duration,
      performance: duration < 100 ? 'fast' : duration < 500 ? 'normal' : 'slow'
    });
  }

  /**
   * Log temporary product creation
   */
  static async logTempProductCreation(
    config: any, 
    productData: any, 
    success: boolean,
    error?: string
  ): Promise<void> {
    if (success) {
      await this.logEvent('temp_product_created', {
        config,
        shopifyProductId: productData.productId,
        price: productData.price,
        expiresAt: productData.expiresAt
      }, 'info', productData.tempProductId);
    } else {
      await this.logEvent('temp_product_creation_failed', {
        config,
        error,
        retryRecommended: true
      }, 'error');
    }
  }

  /**
   * Log cart addition events
   */
  static async logCartAddition(
    productId: string, 
    config: any, 
    success: boolean,
    error?: string
  ): Promise<void> {
    if (success) {
      await this.logEvent('cart_addition_success', {
        productId,
        config,
        conversionCompleted: true
      }, 'info', productId);
    } else {
      await this.logEvent('cart_addition_failed', {
        productId,
        config,
        error,
        customerImpact: 'high'
      }, 'error', productId);
    }
  }

  /**
   * Log cleanup operations
   */
  static async logCleanupOperation(
    productId: string,
    operation: 'success' | 'failed' | 'skipped',
    reason?: string
  ): Promise<void> {
    const level = operation === 'failed' ? 'error' : 'info';
    
    await this.logEvent(`cleanup_${operation}`, {
      productId,
      reason,
      operationType: 'automated_cleanup',
      systemMaintenance: true
    }, level, productId);
  }

  /**
   * Log form interaction events for analytics
   */
  static async logFormInteraction(
    eventType: 'form_started' | 'dimension_changed' | 'material_selected' | 'form_submitted',
    data: any
  ): Promise<void> {
    await this.logEvent(`user_${eventType}`, {
      ...data,
      sessionTracking: true,
      analyticsEvent: true
    });
  }

  /**
   * Log API performance metrics
   */
  static async logAPIPerformance(
    endpoint: string,
    method: string,
    statusCode: number,
    duration: number,
    userAgent?: string
  ): Promise<void> {
    const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warning' : 'info';
    
    await this.logEvent('api_request', {
      endpoint,
      method,
      statusCode,
      duration,
      userAgent,
      performance: {
        fast: duration < 200,
        normal: duration >= 200 && duration < 1000,
        slow: duration >= 1000
      }
    }, level);
  }

  /**
   * Check for alarm conditions and trigger alerts
   */
  private static async checkAlarmConditions(action: string, details: any): Promise<void> {
    try {
      const last15Minutes = new Date(Date.now() - 15 * 60 * 1000);
      
      // Check error rate in last 15 minutes
      const recentErrors = await prisma.activityLog.count({
        where: {
          action: { startsWith: 'error_' },
          createdAt: { gte: last15Minutes }
        }
      });

      const totalEvents = await prisma.activityLog.count({
        where: {
          createdAt: { gte: last15Minutes }
        }
      });

      const errorRate = totalEvents > 0 ? (recentErrors / totalEvents) * 100 : 0;

      // Trigger alarms based on conditions
      if (errorRate > 25) {
        await this.triggerAlarm('high_error_rate', {
          errorRate: `${errorRate.toFixed(2)}%`,
          recentErrors,
          totalEvents,
          timeWindow: '15 minutes'
        });
      }

      // Check for specific critical errors
      if (action.includes('cleanup_max_retries_exceeded')) {
        await this.triggerAlarm('cleanup_system_failure', {
          action,
          details,
          severity: 'critical'
        });
      }

      if (action.includes('temp_product_creation_failed')) {
        const recentCreationFailures = await prisma.activityLog.count({
          where: {
            action: 'error_temp_product_creation_failed',
            createdAt: { gte: new Date(Date.now() - 5 * 60 * 1000) } // Last 5 minutes
          }
        });

        if (recentCreationFailures > 5) {
          await this.triggerAlarm('product_creation_system_failure', {
            failureCount: recentCreationFailures,
            timeWindow: '5 minutes',
            severity: 'high'
          });
        }
      }

    } catch (error) {
      console.error('❌ Error in alarm checking:', error);
    }
  }

  /**
   * Trigger system alarms
   */
  private static async triggerAlarm(
    alarmType: string, 
    context: any
  ): Promise<void> {
    const alarmData = {
      alarmType,
      context,
      timestamp: new Date().toISOString(),
      severity: context.severity || 'medium',
      autoTriggered: true
    };

    // Log the alarm
    await this.logEvent('system_alarm_triggered', alarmData, 'error');

    // In production, you would send this to:
    // - Slack/Discord webhook
    // - Email notification
    // - SMS alert
    // - PagerDuty/Opsgenie
    // - CloudWatch/DataDog

    console.log('🚨 ALARM TRIGGERED:', alarmData);
    
    // Mock notification (replace with real implementation)
    await this.sendMockNotification(alarmType, context);
  }

  /**
   * Mock notification system (replace with real implementation)
   */
  private static async sendMockNotification(alarmType: string, context: any): Promise<void> {
    console.log(`📧 [MOCK NOTIFICATION] ${alarmType}:`, context);
    
    // In real implementation:
    // await sendSlackWebhook(alarmType, context);
    // await sendEmail(alarmType, context);
    // await triggerPagerDuty(alarmType, context);
  }

  /**
   * Get comprehensive metrics for dashboard
   */
  static async getLogMetrics(hours: number = 24): Promise<LogMetrics> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    try {
      // Get total events
      const totalEvents = await prisma.activityLog.count({
        where: { createdAt: { gte: since } }
      });

      // Get error count
      const errorCount = await prisma.activityLog.count({
        where: {
          action: { startsWith: 'error_' },
          createdAt: { gte: since }
        }
      });

      // Calculate success rate
      const successRate = totalEvents > 0 ? ((totalEvents - errorCount) / totalEvents) * 100 : 100;

      // Get top actions
      const actionStats = await prisma.activityLog.groupBy({
        by: ['action'],
        where: { createdAt: { gte: since } },
        _count: { action: true },
        orderBy: { _count: { action: 'desc' } },
        take: 10
      });

      const topActions = actionStats.map((stat: any) => ({
        action: stat.action,
        count: stat._count.action
      }));

      // Get recent errors
      const recentErrorsRaw = await prisma.activityLog.findMany({
        where: {
          action: { startsWith: 'error_' },
          createdAt: { gte: since }
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          action: true,
          details: true,
          createdAt: true
        }
      });

      const recentErrors = recentErrorsRaw.map((log: any) => ({
        id: log.id,
        action: log.action,
        error: this.extractErrorMessage(log.details),
        timestamp: log.createdAt.toISOString()
      }));

      // Determine system health
      let systemHealth: 'healthy' | 'warning' | 'critical' = 'healthy';
      if (successRate < 95) systemHealth = 'warning';
      if (successRate < 85) systemHealth = 'critical';
      if (errorCount > 50) systemHealth = 'warning';
      if (errorCount > 100) systemHealth = 'critical';

      return {
        totalEvents,
        errorCount,
        successRate: Math.round(successRate * 100) / 100,
        topActions,
        recentErrors,
        systemHealth
      };

    } catch (error) {
      console.error('Error getting log metrics:', error);
      return {
        totalEvents: 0,
        errorCount: 0,
        successRate: 0,
        topActions: [],
        recentErrors: [],
        systemHealth: 'critical'
      };
    }
  }

  /**
   * Extract error message from log details
   */
  private static extractErrorMessage(details: string | null): string {
    if (!details) return 'No error details';
    
    try {
      const parsed = JSON.parse(details);
      return parsed.error || parsed.message || 'Unknown error';
    } catch {
      return details.substring(0, 100);
    }
  }

  /**
   * Clean old logs (retention policy)
   */
  static async cleanOldLogs(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
    
    const result = await prisma.activityLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate }
      }
    });

    await this.logEvent('log_retention_cleanup', {
      deletedCount: result.count,
      daysToKeep,
      cutoffDate: cutoffDate.toISOString()
    });

    return result.count;
  }
}