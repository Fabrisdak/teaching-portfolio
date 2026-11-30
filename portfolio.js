const printButton = document.querySelector('[data-print]');

if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}

const scoreKey = document.querySelector('[data-score-key]');

if (scoreKey) {
  for (const table of document.querySelectorAll('.score-table')) {
    const cells = [...table.tBodies[0].rows].map(row => row.cells[1]);
    const highest = Math.max(...cells.map(cell => Number(cell.textContent)));

    for (const cell of cells) {
      const score = cell.textContent.trim();
      const visual = document.createElement('span');
      const bar = document.createElement('span');
      visual.className = 'score-visual';
      bar.className = 'score-bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.style.setProperty('--score-fill', highest > 0 ? `${Number(score) / highest * 100}%` : '0%');
      visual.append(bar, score);
      cell.replaceChildren(visual);
    }
  }

  scoreKey.hidden = false;

  const notesOpenedForPrint = new Set();

  window.addEventListener('beforeprint', () => {
    for (const note of document.querySelectorAll('.inventory-note:not([open])')) {
      notesOpenedForPrint.add(note);
      note.open = true;
    }
  });

  window.addEventListener('afterprint', () => {
    for (const note of notesOpenedForPrint) {
      note.open = false;
    }
    notesOpenedForPrint.clear();
  });
}

const featureCheck = document.querySelector('[data-feature-check]');

if (featureCheck) {
  const feedback = featureCheck.querySelector('[role="status"]');
  featureCheck.addEventListener('submit', event => {
    event.preventDefault();
    const selected = new FormData(featureCheck).getAll('available');

    if (selected.length === 0) {
      feedback.textContent = 'Choose the inputs you think you could use at 8 a.m.';
    } else if (selected.includes('next-by-type') || selected.includes('next-total')) {
      feedback.textContent = 'The rental counts for 8 to 9 a.m. arrive after the forecast. Check your choices against the clock and try again.';
    } else if (selected.length === 1) {
      feedback.textContent = 'That value is available at 8 a.m. Look for one more.';
    } else {
      feedback.textContent = 'Correct. You already know the calendar, and this exercise assumes the 7 to 8 a.m. rental count has arrived.';
    }
  });

  featureCheck.addEventListener('change', () => {
    feedback.textContent = '';
  });

  featureCheck.hidden = false;
}
