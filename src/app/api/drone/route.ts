import { postDroneData } from "~/server/db/calls";

export type dronePostReqType = {
  date: Date;
  conductivity?: number | null;
  density?: number | null;
  salinity?: number | null;
  pressure?: number | null;
  temperature?: number | null;
  turbidity?: number | null;
  chlorophyll?: number | null;
  oxygen?: number | null;
  pH?: number | null;
  depth?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  altitude?: number | null;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<dronePostReqType>;
  if (!body.date || isNaN(new Date(body.date).getTime())) {
    return new Response(JSON.stringify({ error: "Invalid or missing date" }), {
      status: 400
    });
  }
  body.date = new Date(body.date);
  try {
    const dbResponse = await postDroneData(body as dronePostReqType);

    return new Response(JSON.stringify({ body, dbResponse }), { status: 200 });
  } catch (error) {
    console.error("Error inserting data:", error);
    return new Response(JSON.stringify({ error: "Error inserting data" }), {
      status: 500
    });
  }
}
