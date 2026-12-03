import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const viewports = [
  { height: 900, name: 'desktop', width: 1400 },
  { height: 568, name: 'mobile', width: 320 },
];

const expectNoA11yViolations = async (page: Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations.map(({ id, impact, help }) => `${impact}: ${id} - ${help}`);

  expect(violations, violations.join('\n')).toEqual([]);
};

const expectNoHorizontalOverflow = async (page: Page) => {
  const widths = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(widths.scrollWidth).toBeLessThanOrEqual(widths.clientWidth);
};

for (const viewport of viewports) {
  test(`has no detectable a11y violations on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ height: viewport.height, width: viewport.width });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Technology Education Focus' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });
}

test('opens and closes project details with React state', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Open rebasic details' }).click();

  const dialog = page.getByRole('dialog', { name: 'rebasic' });
  await expect(dialog).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expect(page.getByRole('link', { name: 'https://github.com/lpmi-13/rebasic' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});

test('provides descriptive alt text for every image', async ({ page }) => {
  await page.goto('/');

  const altTexts = await page.locator('img').evaluateAll((images) => (
    images.map((image) => image.getAttribute('alt')?.trim() ?? '')
  ));

  expect(altTexts.length).toBeGreaterThan(0);
  expect(altTexts.filter((altText) => altText.length < 10)).toEqual([]);
  expect(altTexts).not.toContain('avatar');
  expect(altTexts).not.toContain('current ideas');
  expect(altTexts).not.toContain('presentations');

  await page.getByRole('button', { name: 'Open project ideas details' }).click();
  await expect(page.getByRole('dialog', { name: 'Project Ideas' }).getByRole('img', {
    name: 'Black outline of a glowing light bulb',
  })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Open presentations details' }).click();
  await expect(page.getByRole('dialog', { name: 'Talks' }).getByRole('img', {
    name: 'YouTube preview card for DevEdOps, day 79 of 90DaysOfDevOps 2024',
  })).toBeVisible();
});

test('lists each talk with its video preview and link', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open presentations details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Talks' });
  await expect(dialog.getByRole('heading', { name: 'Automating AI out of a Job: Vibing SRE Learning Materials' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'YouTube preview card for Automating AI out of a Job: Vibing SRE Learning Materials at SREcon26 EMEA' }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=SzEqq8gFBi0');
  await expect(dialog.getByRole('link', { name: 'https://www.youtube.com/watch?v=SzEqq8gFBi0' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'https://www.usenix.org/conference/srecon26emea/presentation/leskis' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'DevEdOps' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'YouTube preview card for DevEdOps, day 79 of 90DaysOfDevOps 2024' }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=5-Pa2odaGeg');
  await expect(dialog.getByRole('link', { name: 'https://www.youtube.com/watch?v=5-Pa2odaGeg' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'https://www.youtube.com/watch?v=HkkX8_miRIc' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('lists new projects in their intended sections', async ({ page }) => {
  await page.goto('/');

  const technologySection = page.locator('#technology');
  await expect(technologySection.getByRole('heading', { name: 'use-tool' })).toBeVisible();
  await expect(technologySection.getByRole('heading', { name: 'use-practice' })).toBeVisible();
  await expect(technologySection.getByRole('heading', { name: 'OSI Viz' })).toBeVisible();
  await expect(technologySection.getByRole('heading', { name: 'ports ≠ sockets' })).toBeVisible();
  await expect(technologySection.getByRole('heading', { name: 'Napkin Chats' })).toBeVisible();

  const languageSection = page.locator('#language');
  await expect(languageSection.getByRole('heading', { name: 'Rhyme Match' })).toBeVisible();
  await expect(languageSection.getByRole('heading', { name: 'Thai phrase tones' })).toBeVisible();
  await expect(languageSection.getByRole('heading', { name: 'Thai word slice' })).toBeVisible();
  await expect(languageSection.getByRole('heading', { name: 'stress maze' })).toBeVisible();
});

test('presents the revamped Rhyme Match game with current project links', async ({ page }) => {
  await page.goto('/');

  const languageSection = page.locator('#language');
  const rhymeMatchItem = languageSection.locator('.portfolio-item').filter({
    has: page.getByRole('heading', { name: 'Rhyme Match' }),
  });
  await expect(rhymeMatchItem.getByRole('heading', { name: 'Rhyme Match' })).toBeVisible();
  await expect(rhymeMatchItem.getByRole('img', {
    name: 'Word bars that all end in the same orange segment, except one ending in black',
  }))
    .toHaveAttribute('src', /rhyme-match/);

  await rhymeMatchItem.getByRole('button', { name: 'Open Rhyme Match details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Rhyme Match' });
  await expect(dialog).toContainText('same final stressed sound');
  await expect(dialog.getByRole('link', {
    name: 'https://github.com/lpmi-13/rhyme-match-game',
  })).toHaveAttribute('href', 'https://github.com/lpmi-13/rhyme-match-game');
  await expect(dialog.getByRole('link', {
    name: 'https://rhyme-match-game.netlify.app',
  })).toHaveAttribute('href', 'https://rhyme-match-game.netlify.app');
});

test('orders each section from oldest to newest project', async ({ page }) => {
  await page.goto('/');

  const namesIn = (sectionId: string) => page.locator(`#${sectionId} .portfolio-item h3`).allTextContents();

  expect(await namesIn('technology')).toEqual([
    'rebasic',
    'merge-a-matic',
    'reflog power',
    'ipinder',
    'netmask slider',
    'submodz',
    'parsons problems',
    'cron-trigger',
    'semver-questions',
    'sadpods',
    'jq-pilot',
    'how big is this json?',
    'use-tool',
    'use-practice',
    'OSI Viz',
    'ports ≠ sockets',
    'Napkin Chats',
    'Doom Perf',
    'Forkscape',
  ]);
  expect(await namesIn('language')).toEqual([
    'A(n)Tweet',
    'A(n)Redd',
    'A(n)Writing',
    'Touchwords',
    'sentence factory',
    'stress match',
    'stress maze',
    'Thai word slice',
    'Thai phrase tones',
    'Rhyme Match',
  ]);
  expect(await namesIn('math')).toEqual(['graphit', 'Add Blocks', 'Percent Wheel', 'Angle Drag']);
  expect((await namesIn('miscellaneous')).slice(0, 6)).toEqual([
    'pypobot',
    'GitHub user stats',
    'how fast am I?',
    'K8s The Hard Way - DO',
    'SLO Jams',
    'Karaoke Mix',
  ]);
});

test('Napkin Chats links to its repository and live meeting simulation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Napkin Chats details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Napkin Chats' });
  await expect(dialog).toContainText('capacity planning');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/napkin-chats' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/napkin-chats');
  await expect(dialog.getByRole('link', { name: 'https://napkin-chats.netlify.app' }))
    .toHaveAttribute('href', 'https://napkin-chats.netlify.app');
});

test('Forkscape links to its repository and live explorable explanation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Forkscape details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Forkscape' });
  await expect(dialog).toContainText('copy-on-write');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/forkscape' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/forkscape');
  await expect(dialog.getByRole('link', { name: 'https://forkscape.netlify.app' }))
    .toHaveAttribute('href', 'https://forkscape.netlify.app');
});

test('jq-pilot links to its repository without a live site', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open jq-pilot details' }).click();

  const dialog = page.getByRole('dialog', { name: 'jq-pilot' });
  await expect(dialog).toContainText('practising jq');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/jq-pilot' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/jq-pilot');
  await expect(dialog.getByText('Live at')).toHaveCount(0);
});

test('how big is this json? links to its repository and live practice site', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open how big is this json? details' }).click();

  const dialog = page.getByRole('dialog', { name: 'how big is this json?' });
  await expect(dialog).toContainText('size of JSON payloads');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/howbigisthisjson' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/howbigisthisjson');
  await expect(dialog.getByRole('link', { name: 'https://howbigisthisjson.netlify.app' }))
    .toHaveAttribute('href', 'https://howbigisthisjson.netlify.app');
});

test('Angle Drag links to its repository and live geometry playground', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Angle Drag details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Angle Drag' });
  await expect(dialog).toContainText('interior angles');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/angle-drag' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/angle-drag');
  await expect(dialog.getByRole('link', { name: 'https://angle-drag.netlify.app' }))
    .toHaveAttribute('href', 'https://angle-drag.netlify.app');
});

test('SLO Jams links to its live site without exposing its private repository', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open SLO Jams details' }).click();

  const dialog = page.getByRole('dialog', { name: 'SLO Jams' });
  await expect(dialog).toContainText('Service Level Objectives');
  await expect(dialog.getByRole('link', { name: 'https://slo-jams.com' }))
    .toHaveAttribute('href', 'https://slo-jams.com');
  await expect(dialog.getByText('Github repository')).toHaveCount(0);
});

test('describes how fast am I as a static TypeScript app', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open how fast am I? details' }).click();

  const dialog = page.getByRole('dialog', { name: 'how fast am I?' });
  await expect(dialog).toContainText('TypeScript + Vite + Wikipedia ingestion + d3-geo');
  await expect(dialog).toContainText('interactive map');
});

test('updated projects link to their current live sites', async ({ page }) => {
  await page.goto('/');

  const updatedProjects = [
    { name: 'sentence factory', url: 'https://sentencefactory.netlify.app' },
    { name: 'Touchwords', url: 'https://touchwords.netlify.app' },
    { name: 'A(n)Writing', url: 'https://anwriting.netlify.app' },
    { name: 'A(n)Redd', url: 'https://anredd.netlify.app' },
    { name: 'A(n)Tweet', url: 'https://antweet.netlify.app' },
  ];

  for (const project of updatedProjects) {
    await page.getByRole('button', { name: `Open ${project.name} details` }).click();

    const dialog = page.getByRole('dialog', { name: project.name });
    const liveLink = dialog.getByRole('link', { name: project.url });
    await expect(liveLink).toHaveAttribute('href', project.url);

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  }
});

test('new USE projects expose their repository and playground links', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Open use-tool details' }).click();
  const toolDialog = page.getByRole('dialog', { name: 'use-tool' });
  await expect(toolDialog.getByRole('link', { name: 'https://github.com/lpmi-13/use-tool' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/use-tool');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Open use-practice details' }).click();
  const practiceDialog = page.getByRole('dialog', { name: 'use-practice' });
  await expect(practiceDialog.getByRole('link', { name: 'https://github.com/lpmi-13/use-practice' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/use-practice');
  const playgroundUrl = 'https://labs.iximiuz.com/playgrounds/use-practice-4ce4816f';
  await expect(practiceDialog.getByRole('link', { name: playgroundUrl }))
    .toHaveAttribute('href', playgroundUrl);
});

test('Project Ideas samples five ideas and points to the current-projects repo', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open project ideas details' }).click();

  const dialog = page.getByRole('dialog', { name: 'Project Ideas' });
  await expect(dialog.locator('.detail-list > li')).toHaveCount(5);
  await expect(dialog.getByRole('link', { name: 'current-projects repo on GitHub' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/current-projects');
  await expect(dialog.getByRole('link', { name: 'https://github.com/lpmi-13/current-projects' }))
    .toHaveAttribute('href', 'https://github.com/lpmi-13/current-projects');
});
