import { NextResponse } from "next/server";
import { customHostAllows } from "../../contracts/custom-host.mjs";

export function proxy(request) {
  if (!customHostAllows(request.headers.get("host"), request.nextUrl.pathname))
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.next();
}
