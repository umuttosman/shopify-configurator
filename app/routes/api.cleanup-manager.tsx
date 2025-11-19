import { ActionFunctionArgs, json } from "@remix-run/node";
import { cleanupManager } from "../services/cleanup.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method === "POST") {
    const { action: actionType } = await request.json();
    
    try {
      switch (actionType) {
        case "start":
          cleanupManager.start();
          return json({ 
            success: true, 
            message: "Cleanup manager started successfully" 
          });
          
        case "stop":
          cleanupManager.stop();
          return json({ 
            success: true, 
            message: "Cleanup manager stopped successfully" 
          });
          
        case "stats":
          const stats = await cleanupManager.getCleanupStats();
          return json({ 
            success: true, 
            data: stats 
          });
          
        case "cleanup-now":
          await cleanupManager.processExpiredProducts();
          return json({ 
            success: true, 
            message: "Manual cleanup completed" 
          });
          
        default:
          return json({ 
            error: "Invalid action" 
          }, { status: 400 });
      }
    } catch (error) {
      console.error("Cleanup manager error:", error);
      return json(
        { error: error instanceof Error ? error.message : "Cleanup operation failed" },
        { status: 500 }
      );
    }
  }
  
  return json({ error: "Method not allowed" }, { status: 405 });
};