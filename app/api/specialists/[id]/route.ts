import { getSpecialistWithHospitalById } from "../../../../lib/specialists";

interface SpecialistRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  { params }: SpecialistRouteContext,
) {
  const { id } = await params;
  const specialist = await getSpecialistWithHospitalById(id);

  if (!specialist) {
    return Response.json({ error: "Specialist not found." }, { status: 404 });
  }

  return Response.json({ specialist });
}
