// app/api/auth/debug/route.js
import { getServerSession } from "next-auth";
import { authOptions } from "../[...nextauth]/route";

export async function GET() {
  const session = await getServerSession(authOptions);

  return Response.json({
    message: "Auth Debug",
    session,
    authOptions: {
      secret: authOptions.secret ? "Set" : "Not Set",
      providers: authOptions.providers.map((p) => p.name),
      hasCallbacks: !!authOptions.callbacks,
    },
    env: {
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "Set" : "Not Set",
      NODE_ENV: process.env.NODE_ENV,
    },
  });
}
