import { Page } from '@playwright/test';

export class BettingPage {
  constructor(private page: Page) {}

  readonly balance = this.page.getByTestId('user-balance');
  readonly marketName = this.page.locator('.market-name');
  readonly marketState = this.page.locator('.market-state');
  readonly teamAButton = this.page
    .locator('.selection-btn')
    .filter({ hasText: 'Team A' });
  readonly teamBButton = this.page
    .locator('.selection-btn')
    .filter({ hasText: 'Team B' });
  readonly drawButton = this.page
    .locator('.selection-btn')
    .filter({ hasText: 'Draw' });
  readonly stakeInput = this.page.locator('#stake-input');
  readonly betSlipSelectionName = this.page.locator('#betslip-selection-name');
  readonly betSlipOdds = this.page.locator('#betslip-odds');
  readonly potentialPayout = this.page.locator('#potential-payout');
  readonly placeBetButton = this.page.locator('#place-bet-btn');
  readonly betConfirmation = this.page.locator('#bet-confirmation');

  async open() {
    await this.page.goto('/');
  }

  async selectTeamA() {
    await this.teamAButton.click();
  }

  async placeBet(stake: string) {
    await this.stakeInput.fill(stake);
    await this.placeBetButton.click();
  }
}
