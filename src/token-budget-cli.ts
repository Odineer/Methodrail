import { resolve } from "node:path";
import { formatBudget, writeBudget } from "./token-budget.js";

const root = resolve(process.cwd());
const flag = process.argv[2];
if (flag === "--init") writeBudget(root, "init");
else if (flag === "--lower") writeBudget(root, "lower");
console.log(formatBudget(root));
