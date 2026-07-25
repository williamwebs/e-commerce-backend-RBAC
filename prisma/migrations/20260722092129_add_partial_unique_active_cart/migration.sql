-- This is an empty migration.
CREATE UNIQUE INDEX "carts_one_active_per_user"
ON "carts" ("userId")
WHERE "status" = 'ACTIVE';