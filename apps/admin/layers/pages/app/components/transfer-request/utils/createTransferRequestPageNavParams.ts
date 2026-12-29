export function createTransferRequestPageNavParams(options: {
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
  return {
    name: PageNames.TransferRequest,
    query: {
      app: JSON.stringify(options.app),
      requestId: options.requestId,
      sender: JSON.stringify(options.sender),
    },
  };
}
