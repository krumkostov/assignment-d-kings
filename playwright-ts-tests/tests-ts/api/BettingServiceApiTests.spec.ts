import { test, expect } from '../../utils.ts/fixtures';
import {
  resetApp,
  createUser,
  createMarket,
  placeBet,
} from '../../tests-ts/helpers/apiHelpers';

test.describe('Api tests', () => {
  test.beforeEach(async ({ api }) => {
    await resetApp(api);
  });

  test('TC-001 Bet Placement Creates Active Bet and Checks Balance', async ({
    api,
  }) => {
    const initialBalance = 200;
    const stake = 10;
    const odds = 2.5;

    const user = await createUser(api, 'Test User', initialBalance);
    const market = await createMarket(
      api,
      'Match Winner',
      crypto.randomUUID(),
      'Test Event',
      [{ name: 'Team A', odds }],
    );

    const teamASelection = market.selections.find(
      (selection: any) => selection.name === 'Team A',
    );

    await placeBet(api, user.id, teamASelection.id, stake);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Active');

    const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);

    expect(bets).toHaveLength(1);

    const teamABet = bets.find((bet: any) => bet.selectionName === 'Team A');

    expect(teamABet.state).toBe('Active');
    expect(teamABet.stake).toBe(stake);
    expect(teamABet.odds).toBe(odds);
    expect(teamABet.selectionName).toBe('Team A');

    const balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(initialBalance - stake);
  });

  test('TC-002 Suspended Market Rejects New Bets', async ({ api }) => {
    const initialBalance = 100;
    const stake = 10;

    const user = await createUser(api, 'Test User', initialBalance);

    const market = await createMarket(
      api,
      'Match Winner',
      crypto.randomUUID(),
      'Test Event',
      [{ name: 'Team A', odds: 2.5 }],
    );

    const teamASelection = market.selections.find(
      (selection: any) => selection.name === 'Team A',
    );

    await api.path(`/markets/${market.id}/suspend`).postRequest(200);

    await expect
      .poll(async () => {
        const currentMarket = await api
          .path(`/markets/${market.id}`)
          .getRequest(200);

        return currentMarket.state;
      })
      .toBe('Suspended');

    await api
      .path(`/users/${user.id}/bets`)
      .body({
        selectionId: teamASelection.id,
        stake,
      })
      .postRequest(409);

    const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);

    expect(bets).toHaveLength(0);

    const balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(initialBalance);
  });

  test('TC-004 Settlement Pays Winning Bet Correctly', async ({ api }) => {
    const initialBalance = 100;
    const stake = 10;
    const teamAOdds = 2.5;
    const teamBOdds = 1.8;
    const eventId = crypto.randomUUID();

    const user = await createUser(api, 'Test User', initialBalance);

    const market = await createMarket(
      api,
      'Match Winner',
      eventId,
      'Test Event',
      [
        { name: 'Team A', odds: teamAOdds },
        { name: 'Team B', odds: teamBOdds },
      ],
    );

    const teamASelection = market.selections.find(
      (selection: any) => selection.name === 'Team A',
    );

    await placeBet(api, user.id, teamASelection.id, stake);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Active');

    await api
      .path(`/events/${eventId}/result`)
      .body({ winningSelectionId: teamASelection.id })
      .postRequest(200);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Won');

    const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);

    const teamABet = bets.find((bet: any) => bet.selectionName === 'Team A');

    const expectedPayout = stake * teamAOdds;
    const expectedBalance = initialBalance - stake + expectedPayout;

    expect(teamABet.state).toBe('Won');
    expect(teamABet.stake).toBe(stake);
    expect(teamABet.odds).toBe(teamAOdds);
    expect(teamABet.payout).toBe(expectedPayout);

    const balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(expectedBalance);
  });

  test('TC-005 Active Bet Survives Market Suspension', async ({ api }) => {
    const initialBalance = 100;
    const stake = 10;
    const teamAOdds = 2.5;
    const teamBOdds = 1.8;
    const eventId = crypto.randomUUID();

    const user = await createUser(api, 'Test User', initialBalance);

    const market = await createMarket(
      api,
      'Match Winner',
      eventId,
      'Test Event',
      [
        { name: 'Team A', odds: teamAOdds },
        { name: 'Team B', odds: teamBOdds },
      ],
    );

    const teamASelection = market.selections.find(
      (selection: any) => selection.name === 'Team A',
    );

    await placeBet(api, user.id, teamASelection.id, stake);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Active');

    await api.path(`/markets/${market.id}/suspend`).postRequest(200);

    await expect
      .poll(async () => {
        const currentMarket = await api
          .path(`/markets/${market.id}`)
          .getRequest(200);
        return currentMarket.state;
      })
      .toBe('Suspended');

    const betsAfterSuspension = await api
      .path(`/users/${user.id}/bets`)
      .getRequest(200);

    const activeTeamABet = betsAfterSuspension.find(
      (bet: any) => bet.selectionName === 'Team A',
    );

    expect(activeTeamABet.state).toBe('Active');

    await api.path(`/markets/${market.id}/resume`).postRequest(200);

    await expect
      .poll(async () => {
        const currentMarket = await api
          .path(`/markets/${market.id}`)
          .getRequest(200);
        return currentMarket.state;
      })
      .toBe('Open');

    await api
      .path(`/events/${eventId}/result`)
      .body({ winningSelectionId: teamASelection.id })
      .postRequest(200);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Won');

    const settledBets = await api
      .path(`/users/${user.id}/bets`)
      .getRequest(200);

    const settledTeamABet = settledBets.find(
      (bet: any) => bet.selectionName === 'Team A',
    );

    const expectedPayout = stake * teamAOdds;
    const expectedBalance = initialBalance - stake + expectedPayout;

    expect(settledTeamABet.state).toBe('Won');
    expect(settledTeamABet.payout).toBe(expectedPayout);

    const balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(expectedBalance);
  });

  test('TC-007 Settlement Is Idempotent', async ({ api }) => {
    const initialBalance = 100;
    const stake = 10;
    const teamAOdds = 2.5;
    const teamBOdds = 1.8;
    const eventId = crypto.randomUUID();

    const user = await createUser(api, 'Test User', initialBalance);

    const market = await createMarket(
      api,
      'Match Winner',
      eventId,
      'Test Event',
      [
        { name: 'Team A', odds: teamAOdds },
        { name: 'Team B', odds: teamBOdds },
      ],
    );

    const teamASelection = market.selections.find(
      (selection: any) => selection.name === 'Team A',
    );

    await placeBet(api, user.id, teamASelection.id, stake);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Active');

    await api
      .path(`/events/${eventId}/result`)
      .body({ winningSelectionId: teamASelection.id })
      .postRequest(200);

    await expect
      .poll(async () => {
        const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);
        return bets[0]?.state;
      })
      .toBe('Won');

    const expectedPayout = stake * teamAOdds;
    const expectedBalance = initialBalance - stake + expectedPayout;

    let balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(expectedBalance);

    await api
      .path(`/events/${eventId}/result`)
      .body({ winningSelectionId: teamASelection.id })
      .postRequest(200);

    balance = await api.path(`/users/${user.id}/balance`).getRequest(200);

    expect(balance.amount).toBe(expectedBalance);

    const bets = await api.path(`/users/${user.id}/bets`).getRequest(200);

    expect(bets).toHaveLength(1);

    const teamABet = bets.find((bet: any) => bet.selectionName === 'Team A');

    expect(teamABet.state).toBe('Won');
    expect(teamABet.payout).toBe(expectedPayout);
  });
});
