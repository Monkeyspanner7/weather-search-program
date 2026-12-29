import { handleWeatherQuery } from '../src/server/weatherService';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const result = await handleWeatherQuery({
    lat: url.searchParams.get('lat') ?? undefined,
    lon: url.searchParams.get('lon') ?? undefined,
    q: url.searchParams.get('q') ?? undefined,
    name: url.searchParams.get('name') ?? undefined,
    country: url.searchParams.get('country') ?? undefined,
    region: url.searchParams.get('region') ?? undefined,
  });
  return Response.json(result.body, { status: result.status });
}
