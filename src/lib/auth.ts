import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "karden-crm-secret");

export interface Session {
  vendedorId: string;
  nome: string;
  role: "closer" | "admin";
}

// Nome aqui DEVE bater com o campo "Consultor" no Notion
const VENDEDORES: Record<string, { nome: string; pin: string; role: "closer" | "admin" }> = {
  pb: { nome: "Pedro Borotto", pin: "1234", role: "admin" },
  aa: { nome: "Arthur", pin: "1234", role: "closer" },
  tb: { nome: "Thiago", pin: "1234", role: "closer" },
  te: { nome: "Thiago Eliel", pin: "1234", role: "closer" },
  ds: { nome: "Daniel", pin: "1234", role: "closer" },
};

export function validatePin(vendedorId: string, pin: string): Session | null {
  const v = VENDEDORES[vendedorId];
  if (!v || v.pin !== pin) return null;
  return { vendedorId, nome: v.nome, role: v.role };
}

export async function createToken(session: Session): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function getVendedorNome(vendedorId: string): string {
  return VENDEDORES[vendedorId]?.nome || "";
}

export function getAllVendedores() {
  return Object.entries(VENDEDORES).map(([id, v]) => ({
    id,
    nome: v.nome,
    role: v.role,
  }));
}
