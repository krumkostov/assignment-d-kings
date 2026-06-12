import { test, expect } from '@playwright/test';
import { BettingPage } from '../../tests-ts/pages/BettingPage';

test.describe('Betting UI tests', () => {
  test.beforeEach(async ({ page }) => {
    const bettingPage = new BettingPage(page);
    await bettingPage.open();
  });

  test('TC-003 Bet Slip Displays Selections with Correct Odds', async ({
    page,
  }) => {
    const bettingPage = new BettingPage(page);

    const teamAOdds = '2.50';
    const teamBOdds = '1.80';
    const drawOdds = '3.20';

    await expect(bettingPage.marketName).toHaveText('Match Winner');
    await expect(bettingPage.marketState).toHaveText('Open');

    await expect(bettingPage.teamAButton).toContainText(teamAOdds);
    await expect(bettingPage.teamBButton).toContainText(teamBOdds);
    await expect(bettingPage.drawButton).toContainText(drawOdds);

    await bettingPage.selectTeamA();

    await expect(bettingPage.betSlipSelectionName).toHaveText('Team A');
    await expect(bettingPage.betSlipOdds).toHaveText(teamAOdds);

    await bettingPage.stakeInput.fill('10.00');

    await expect(bettingPage.potentialPayout).toHaveText('£25.00');
  });

  test('TC-006 Balance Updates in UI After Bet Placement', async ({ page }) => {
    const bettingPage = new BettingPage(page);

    await expect(bettingPage.balance).toHaveText('£100.00');

    await bettingPage.selectTeamA();

    await expect(bettingPage.teamAButton).toHaveClass(/selection-btn selected/);

    await bettingPage.stakeInput.fill('10.00');

    await expect(bettingPage.betSlipSelectionName).toHaveText('Team A');
    await expect(bettingPage.stakeInput).toHaveValue('10.00');

    await bettingPage.placeBet('10.00');

    await expect(bettingPage.betConfirmation).toBeVisible();

    await expect(bettingPage.balance).toHaveText('£90.00');
  });
});
