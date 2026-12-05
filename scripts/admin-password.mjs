#!/usr/bin/env node
/**
 * Genera las variables del panel /admin para una contraseña nueva:
 *   npm run admin:password
 * Pide la contraseña dos veces sin mostrarla y escribe ADMIN_PASSWORD_HASH (scrypt "salt:hash")
 * y un ADMIN_SESSION_SECRET nuevo. La contraseña nunca se guarda ni se muestra.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

/** Lee una línea sin mostrar lo que se escribe. */
function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (text) => {
      if (text.includes(question)) process.stdout.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const password = await ask("Contraseña nueva del panel: ");
if (password.length < 12) {
  console.error("Usa al menos 12 caracteres (mejor una frase de varias palabras).");
  process.exit(1);
}
if ((await ask("Repítela: ")) !== password) {
  console.error("Las contraseñas no coinciden. Intenta de nuevo.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");

console.log("\nCopia estas líneas en las variables de entorno de Hostinger (y en .env.local para probar):\n");
console.log(`ADMIN_PASSWORD_HASH=${salt}:${hash}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
console.log("\nCambiar ADMIN_SESSION_SECRET cierra todas las sesiones abiertas del panel. Después vuelve a desplegar.");
