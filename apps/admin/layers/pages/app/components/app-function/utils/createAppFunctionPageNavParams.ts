/**
 * Leads to the function creation page if `fnId` is omitted.
 */
export function createAppFunctionPageNavParams(options: {
  appId: number;
  fnId?: number;
}) {
  return options.fnId
    ? {
      name: PageNames.AppFunction,
      params: { appId: options.appId, fnId: options.fnId },
    }
    : {
      name: PageNames.CreateAppFunction,
      params: { appId: options.appId },
    };
}
