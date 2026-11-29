import fs from "node:fs";

console.log("=== 1. src/integrations/supabase/client.ts ===");
console.log(fs.readFileSync("src/integrations/supabase/client.ts", "utf8"));

console.log("\n=== 2. src/components/EcmdAuthModalController.tsx ===");
console.log(fs.readFileSync("src/components/EcmdAuthModalController.tsx", "utf8"));
