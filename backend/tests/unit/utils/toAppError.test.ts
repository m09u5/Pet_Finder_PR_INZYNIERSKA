import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { toAppError } from "../../../src/utils/toAppError";

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError("database error", { code, clientVersion: "test" });
}

describe("toAppError", () => {
  it("maps database errors to client status codes", () => {
    expect(toAppError(prismaError("P2002"))?.statusCode).toBe(409);
    expect(toAppError(prismaError("P2003"))?.statusCode).toBe(409);
    expect(toAppError(prismaError("P2025"))?.statusCode).toBe(404);
    expect(toAppError(prismaError("P1001"))).toBeNull();
  });

  it("leaves unknown errors unmapped so they end as 500", () => {
    expect(toAppError(new Error("boom"))).toBeNull();
  });
});
