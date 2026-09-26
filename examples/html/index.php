<?php
// The same markup, rendered on the server. PHP writes the classes; the stylesheet does the rest.
$actions = [
    ['label' => 'Send enquiry', 'intent' => 'primary', 'type' => 'submit'],
    ['label' => 'Save for later', 'intent' => 'secondary', 'type' => 'button'],
    ['label' => 'Sold out', 'intent' => 'primary', 'type' => 'button', 'disabled' => true],
];
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Caielum PHP example</title>
    <link rel="stylesheet" href="assets/caielum.min.css" />
    <link rel="stylesheet" href="assets/base.css" />
  </head>
  <body>
    <main style="max-width: 480px; margin: 0 auto; padding: var(--cai-spacing-page-x)">
      <h1 class="cai-text-heading-lg-semibold" style="color: var(--cai-surface-text-brand)">
        Kerala backwaters, 5 nights
      </h1>
      <form style="display: flex; flex-wrap: wrap; gap: var(--cai-spacing-12)">
        <?php foreach ($actions as $action): ?>
          <button
            class="cai-button cai-button--<?= htmlspecialchars($action['intent']) ?> cai-button--md"
            type="<?= htmlspecialchars($action['type']) ?>"
            <?= !empty($action['disabled']) ? 'disabled' : '' ?>
          >
            <span class="cai-button__label"><?= htmlspecialchars($action['label']) ?></span>
          </button>
        <?php endforeach; ?>
      </form>
    </main>
  </body>
</html>
