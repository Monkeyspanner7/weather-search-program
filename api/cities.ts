import { handleCitiesQuery } from '../src/server/weatherService';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') ?? '';
  const result = await handleCitiesQuery(q);
  return Response.json(result.body, { status: result.status });
}
