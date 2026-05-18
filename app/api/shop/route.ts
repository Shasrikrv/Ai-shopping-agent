import { NextResponse } from "next/server";
import { shoppingAgent } from "@/lib/agent";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query } = body;
    const result = await shoppingAgent(query);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
