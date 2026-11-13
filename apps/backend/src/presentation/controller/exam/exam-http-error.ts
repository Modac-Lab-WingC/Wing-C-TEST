import { toDomainApiError } from '#presentation/filter/domain-api-error.js';

export async function mapExamErrors<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throw toDomainApiError(error) ?? error;
  }
}
