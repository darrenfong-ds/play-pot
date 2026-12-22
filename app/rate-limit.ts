type RateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>;
};

function isRateLimiter(value: unknown): value is RateLimiter {
  return Boolean(value) && typeof (value as RateLimiter).limit === "function";
}

// A missing or failing limiter lets staff through: it must never stop a shift.
export async function isRateLimited(limiter: unknown, request: Request, scope: string) {
  if (!isRateLimiter(limiter)) return false;
  const address = request.headers.get("cf-connecting-ip") ?? "unknown";
  try {
    return !(await limiter.limit({ key: `${scope}:${address}` })).success;
  } catch {
    return false;
  }
}

export function tooManyRequests(error: string) {
  return Response.json(
    { error, code: "rate_limited" },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
  );
}
