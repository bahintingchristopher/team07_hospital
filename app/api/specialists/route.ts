import {
  searchSpecialists,
  specialistSearchSchema,
} from "../../../lib/specialists";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const parsed = specialistSearchSchema.safeParse({
    q: searchParams.get("q") ?? undefined,
    specialty: searchParams.get("specialty") ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: "Invalid specialist search parameters.",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const specialists = await searchSpecialists(parsed.data);
  return Response.json({ specialists });
}
