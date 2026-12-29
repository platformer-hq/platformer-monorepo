import type { PageNavOptions } from '~pages/types';

export function navigateToTransferRequestPage(options: {
  app: {
    id: number;
    title: string;
  };
  requestId: number;
  sender: {
    id: number;
    name: string;
  };
}, navOptions?: PageNavOptions) {
  return navigateTo(createTransferRequestPageNavParams(options), navOptions);
}
