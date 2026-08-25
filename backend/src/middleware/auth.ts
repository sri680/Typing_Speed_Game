import { getUserIdFromToken } from '../utils/jwt';

export async function getAuthUserId(request: Request): Promise<string | null> {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return getUserIdFromToken(header.slice(7));
}
