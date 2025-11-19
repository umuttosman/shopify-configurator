-- CreateIndex
CREATE INDEX "idx_action_created" ON "activity_logs"("action", "createdAt");

-- CreateIndex
CREATE INDEX "idx_created_at_log" ON "activity_logs"("createdAt");

-- CreateIndex
CREATE INDEX "idx_status_expires" ON "temp_products"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "idx_created_at" ON "temp_products"("createdAt");

-- CreateIndex
CREATE INDEX "idx_config" ON "temp_products"("boy", "en", "materyal");
