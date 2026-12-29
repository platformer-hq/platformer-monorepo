export function preloadTransferRequestPage(options: {
  app: {
    id: number;
    title: string;
  };
  requestId: number;
  sender: {
    id: number;
    name: string;
  };
}) {
  preloadRouteComponents(createTransferRequestPageNavParams(options));
}
