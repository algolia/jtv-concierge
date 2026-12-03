import { expect, test } from '@playwright/test';
import { EARRINGS, RING, stubAgentTurn } from './fixtures/agentStream';

/* Direct React path: a stubbed agent turn renders the intro and one tile per product. */
test('a grouped-results turn renders tiles in the React example', async ({ page }) => {
  await stubAgentTurn(page, {
    hits: [RING, EARRINGS],
    intro: 'Here is what fits the brief.',
    groups: [
      { title: 'Halo rings', objectIDs: [RING.objectID] },
      { title: 'Everyday hoops', objectIDs: [EARRINGS.objectID] },
    ],
  });
  await page.goto('/react.html');
  await page.getByRole('button', { name: 'Ask JTV' }).click();
  const box = page.getByRole('textbox', { name: 'Type your message...' });
  await box.fill('Show me something for a gift');
  await box.press('Enter');

  await expect(page.locator('a.jtv-chat-card')).toHaveCount(2);
  await expect(page.locator('.ais-ChatToolGroupedResults-intro')).toHaveText(
    'Here is what fits the brief.',
  );
  await expect(
    page.locator(`a.jtv-chat-card[href="/product/${RING.objectID}"] img`),
  ).toHaveAttribute('alt', RING.Catalog_TitleDescription);
});
