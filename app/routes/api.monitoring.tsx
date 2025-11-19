import { LoaderFunctionArgs, json } from "@remix-run/node";
import { ProductionLogger } from "../services/logger.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const hours = parseInt(url.searchParams.get('hours') || '24');
  
  try {
    const metrics = await ProductionLogger.getLogMetrics(hours);
    
    return json({
      success: true,
      data: metrics
    });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Failed to get metrics" },
      { status: 500 }
    );
  }
};