import { errorClassWithData } from 'error-kid';

export class TimeoutError extends errorClassWithData<{ timeout: number }, [timeout: number]>({
  data: timeout => ({ timeout }),
  name: 'TimeoutError',
  super: timeout => [`Timeout: ${timeout}ms`],
}) {
}
