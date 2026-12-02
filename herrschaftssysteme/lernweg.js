for (const form of document.querySelectorAll('[data-quiz]')) {
  const questions = [...form.querySelectorAll('fieldset')];
  const status = form.querySelector('[role="status"]');

  function clearFeedback() {
    status.textContent = '';
    for (const question of questions) {
      question.querySelector('.question-result').hidden = true;
    }
  }

  form.querySelector('button[type="submit"]').disabled = false;
  form.addEventListener('change', clearFeedback);
  form.addEventListener('reset', clearFeedback);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const choices = questions.map(question => question.querySelector('input:checked'));
    const missing = choices.indexOf(null);

    if (missing !== -1) {
      status.textContent = 'Bitte beantworten Sie zuerst alle Fragen.';
      questions[missing].querySelector('input').focus();
      return;
    }

    let correctCount = 0;
    for (const [index, question] of questions.entries()) {
      const correct = choices[index].value === question.dataset.answer;
      const result = question.querySelector('.question-result');
      if (correct) correctCount += 1;
      result.dataset.result = correct ? 'correct' : 'wrong';
      result.querySelector('.question-mark').textContent = correct ? 'Richtig' : 'Schauen Sie noch einmal hin';
      result.hidden = false;
    }
    status.textContent = String(correctCount) + ' von ' + questions.length + ' richtig. Die Erklärungen stehen unter den Fragen.';
  });
}

const checks = [...document.querySelectorAll('[data-progress]')];
if (checks.length) {
  const storageKey = 'herrschaftssysteme-dg51-kann-liste-v1';
  const status = document.querySelector('#progress-status');
  const meter = document.querySelector('#progress-meter');
  const reset = document.querySelector('#clear-progress');

  function savedChecks() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  }

  function drawProgress(save) {
    const selected = checks.filter(check => check.checked).map(check => check.dataset.progress);
    meter.value = selected.length;
    status.textContent = String(selected.length) + ' von ' + checks.length + ' Lernzielen abgehakt';
    reset.disabled = selected.length === 0;
    if (save) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(selected));
      } catch {
        document.querySelector('#progress-storage-note').textContent =
          'Dieser Browser blockiert die Speicherung. Die Häkchen gelten für die geöffnete Seite.';
      }
    }
  }

  const saved = savedChecks();
  for (const check of checks) check.checked = saved.has(check.dataset.progress);
  drawProgress(false);

  for (const check of checks) check.addEventListener('change', () => drawProgress(true));
  reset.addEventListener('click', () => {
    for (const check of checks) check.checked = false;
    drawProgress(true);
    checks[0].focus();
  });
}
