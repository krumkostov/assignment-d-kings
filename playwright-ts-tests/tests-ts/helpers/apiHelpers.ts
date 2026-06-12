export async function resetApp(api: any) {
  return api.path('/admin/reset').postRequest(200);
}

export async function createUser(api: any, name: string, balance: number) {
  return api
    .path('/users')
    .body({
      name,
      balance,
    })
    .postRequest(201);
}

export async function createMarket(
  api: any,
  name: string,
  eventId: string,
  eventName: string,
  selections: { name: string; odds: number }[],
) {
  return api
    .path('/markets')
    .body({
      name,
      eventId,
      eventName,
      selections,
    })
    .postRequest(201);
}

export async function placeBet(
  api: any,
  userId: string,
  selectionId: string,
  stake: number,
) {
  return api
    .path(`/users/${userId}/bets`)
    .body({
      selectionId,
      stake,
    })
    .postRequest(202);
}
