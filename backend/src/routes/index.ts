import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller.js";
import { budgetRoutes } from "./budget.routes.js";
import { categoryRoutes } from "./category.routes.js";
import { reportRoutes } from "./report.routes.js";
import { settingsRoutes } from "./settings.routes.js";
import { transactionRoutes } from "./transaction.routes.js";
import { walletRoutes } from "./wallet.routes.js";
import { chatRoutes } from "./chat.routes.js";

export const apiRoutes = Router();

apiRoutes.get("/dashboard", dashboardController.get);
apiRoutes.use("/wallets", walletRoutes);
apiRoutes.use("/categories", categoryRoutes);
apiRoutes.use("/transactions", transactionRoutes);
apiRoutes.use("/budgets", budgetRoutes);
apiRoutes.use("/settings", settingsRoutes);
apiRoutes.use("/reports", reportRoutes);
apiRoutes.use("/chat", chatRoutes);
