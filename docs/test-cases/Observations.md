API - The existing API test cases cover the main workflows, but there are several additional scenarios that are important from a business and data integrity perspective. These scenarios are not currently covered and would provide additional confidence in the service behavior.

| API Scenario                                 | What it verifies                                                                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Losing bet settlement                        | Verifies that a bet becomes `Lost` when the selected outcome does not win, no payout is issued, and the user's balance remains unchanged after the stake deduction. |
| Insufficient balance                         | Verifies that a user cannot place a bet with a stake greater than the available balance and that no bet is created.                                                 |
| Negative stake                               | Verifies that negative stake values are rejected and do not affect user balance or create a bet.                                                                    |
| Zero stake                                   | Verifies that a stake value of zero is rejected and does not result in an active bet.                                                                               |
| Odds change after bet placement              | Verifies that an existing bet keeps the odds that were available at the time it was placed, even if the selection odds change later.                                |
| New bet uses updated odds                    | Verifies that newly placed bets use the latest available odds after an odds update.                                                                                 |
| Invalid selection id                         | Verifies that a bet cannot be placed against a non existing selection and that the request is handled correctly.                                                    |
| Settlement with both winning and losing bets | Verifies that multiple bets on different outcomes are settled correctly and that each user receives the appropriate result.                                         |
| Duplicate bet requests                       | Verifies that multiple requests are processed consistently and that balance and bet records remain accurate.                                                        |
| Admin reset clears existing data             | Verifies that the reset endpoint removes previously created entities and returns the system to a clean state.                                                       |

UI - One e2e test case can be created to cove all main functionalities of the page

# TC-08 User Can Calculate Payout and View Placed Bets in My Bets

## Preconditions

- Market "Match Winner" is in OPEN state
- Available selections:
  - Team A (2.50)
  - Team B (1.80)
  - Draw (3.20)
- User balance = £100.00

## Steps

| #   | Action                        | Data                       | Expected Result                                                      |
| --- | ----------------------------- | -------------------------- | -------------------------------------------------------------------- |
| 1   | Navigate to the application   | URL: http://localhost:5000 | Page loads successfully                                              |
| 2   | Verify available selections   | Team A, Team B, Draw       | All selections and their odds are displayed                          |
| 3   | Select Team A and enter stake | Stake: £10.00              | Potential payout = £25.00                                            |
| 4   | Select Team B and enter stake | Stake: £10.00              | Potential payout = £18.00                                            |
| 5   | Select Draw and enter stake   | Stake: £10.00              | Potential payout = £32.00                                            |
| 6   | Select Team A and place a bet | Stake: £10.00              | Bet confirmation message is displayed                                |
| 7   | Verify "My Bets" section      | Team A                     | Team A bet is displayed with stake = £10.00                          |
| 8   | Select Team B and place a bet | Stake: £10.00              | Bet confirmation message is displayed                                |
| 9   | Verify "My Bets" section      | Team B                     | Team B bet is displayed with stake = £10.00                          |
| 10  | Select Draw and place a bet   | Stake: £10.00              | Bet confirmation message is displayed                                |
| 11  | Verify "My Bets" section      | Draw                       | Draw bet is displayed with stake = £10.00                            |
| 12  | Verify all bets               | Team A, Team B, Draw       | Three bets are displayed in "My Bets" with the correct stake amounts |
