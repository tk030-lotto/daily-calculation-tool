/**
 * 日常計算ツール - UIコントローラー (js/app.js)
 */
document.addEventListener('DOMContentLoaded', () => {
  // ----------------------------------------------------
  // 0. 共通描画・安全実行ヘルパー
  // ----------------------------------------------------
  function renderPlaceholder(box, message) {
    box.innerHTML = `<div class="result-placeholder">${DateUtils.escapeHTML(message)}</div>`;
  }

  function renderError(box, message) {
    box.innerHTML = `
      <div class="result-card error" role="alert">
        <strong>入力エラー:</strong> ${DateUtils.escapeHTML(message)}
      </div>`;
  }

  function runSafeCalculation(box, calcFn) {
    try {
      calcFn();
    } catch (err) {
      console.error(err);
      renderError(box, '計算処理中に予期しないエラーが発生しました。入力内容を確認してください。');
    }
  }

  document.querySelectorAll('.calc-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
    });
  });

  // ----------------------------------------------------
  // 1. タブナビゲーション制御（WAI-ARIA 対応）
  // ----------------------------------------------------
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  function activateTab(btn) {
    const targetTab = btn.dataset.tab;

    tabButtons.forEach(b => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    tabPanels.forEach(p => {
      const isTarget = p.id === `panel-${targetTab}`;
      p.classList.toggle('active', isTarget);
      p.hidden = !isTarget;
    });
  }

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + offset + tabButtons.length) % tabButtons.length;
      const nextBtn = tabButtons[nextIndex];
      activateTab(nextBtn);
      nextBtn.focus();
    });
  });

  // ----------------------------------------------------
  // 2. 年齢計算パネル
  // ----------------------------------------------------
  const ageBirthInput = document.getElementById('age-birth-date');
  const ageBaseInput = document.getElementById('age-base-date');
  const btnCalcAge = document.getElementById('btn-calc-age');
  const btnResetAge = document.getElementById('btn-reset-age');
  const resultAgeBox = document.getElementById('result-age');

  ageBaseInput.value = DateUtils.getTodayString();

  function handleAgeCalculation() {
    runSafeCalculation(resultAgeBox, () => {
      const birthVal = ageBirthInput.value;
      const baseVal = ageBaseInput.value || DateUtils.getTodayString();

      if (!birthVal) {
        renderPlaceholder(resultAgeBox, '生年月日を入力すると結果がここに表示されます');
        return;
      }

      const res = AgeCalculator.calculate(birthVal, baseVal);
      if (res.error) {
        renderError(resultAgeBox, res.error);
        return;
      }

      resultAgeBox.innerHTML = `
        <div class="result-card success">
          <span class="result-badge">年齢計算結果</span>
          <div class="result-main">
            <span class="result-value">${DateUtils.escapeHTML(res.age)}</span>
            <span class="result-unit">歳（満年齢）</span>
          </div>
          <div class="result-sub">
            <div class="result-row">
              <span>経過期間:</span>
              <strong>${DateUtils.escapeHTML(res.periodText)}</strong>
            </div>
            <div class="result-row">
              <span>生まれてからの総日数:</span>
              <span>${DateUtils.escapeHTML(res.totalDays.toLocaleString())} 日</span>
            </div>
          </div>
        </div>`;
    });
  }

  btnCalcAge.addEventListener('click', handleAgeCalculation);
  ageBirthInput.addEventListener('input', handleAgeCalculation);
  ageBaseInput.addEventListener('input', handleAgeCalculation);

  btnResetAge.addEventListener('click', () => {
    ageBirthInput.value = '';
    ageBaseInput.value = DateUtils.getTodayString();
    renderPlaceholder(resultAgeBox, '生年月日を入力すると結果がここに表示されます');
  });

  // ----------------------------------------------------
  // 3. 日付計算パネル
  // ----------------------------------------------------
  const dateBaseInput = document.getElementById('date-base-date');
  const dateDaysInput = document.getElementById('date-days-count');
  const btnCalcDate = document.getElementById('btn-calc-date');
  const btnResetDate = document.getElementById('btn-reset-date');
  const resultDateBox = document.getElementById('result-date');

  dateBaseInput.value = DateUtils.getTodayString();

  function handleDateCalculation() {
    runSafeCalculation(resultDateBox, () => {
      const baseVal = dateBaseInput.value;
      const daysVal = dateDaysInput.value;
      const direction = document.querySelector('input[name="date-direction"]:checked')?.value || 'after';

      if (!baseVal || daysVal === '') {
        renderPlaceholder(resultDateBox, '基準日と日数を入力すると結果がここに表示されます');
        return;
      }

      const res = DateCalculator.calculate(baseVal, daysVal, direction);
      if (res.error) {
        renderError(resultDateBox, res.error);
        return;
      }

      const directionLabel = direction === 'after' ? `${daysVal} 日後` : `${daysVal} 日前`;

      resultDateBox.innerHTML = `
        <div class="result-card success">
          <span class="result-badge">${DateUtils.escapeHTML(directionLabel)} の日付</span>
          <div class="result-main">
            <span class="result-value result-value--date">${DateUtils.escapeHTML(res.formattedJapanese)}</span>
          </div>
          <div class="result-sub">
            <div class="result-row">
              <span>ISO形式:</span>
              <strong>${DateUtils.escapeHTML(res.dateString)}</strong>
            </div>
            <div class="result-row">
              <span>基準日:</span>
              <span>${DateUtils.escapeHTML(baseVal)}</span>
            </div>
          </div>
        </div>`;
    });
  }

  btnCalcDate.addEventListener('click', handleDateCalculation);
  dateBaseInput.addEventListener('input', handleDateCalculation);
  dateDaysInput.addEventListener('input', handleDateCalculation);
  document.querySelectorAll('input[name="date-direction"]').forEach(r => {
    r.addEventListener('change', handleDateCalculation);
  });

  btnResetDate.addEventListener('click', () => {
    dateBaseInput.value = DateUtils.getTodayString();
    dateDaysInput.value = '30';
    const defaultRadio = document.querySelector('input[name="date-direction"][value="after"]');
    if (defaultRadio) defaultRadio.checked = true;
    handleDateCalculation();
  });

  // ----------------------------------------------------
  // 4. 期間計算パネル
  // ----------------------------------------------------
  const periodStartInput = document.getElementById('period-start-date');
  const periodEndInput = document.getElementById('period-end-date');
  const btnCalcPeriod = document.getElementById('btn-calc-period');
  const btnResetPeriod = document.getElementById('btn-reset-period');
  const resultPeriodBox = document.getElementById('result-period');

  periodStartInput.value = DateUtils.getTodayString();
  periodEndInput.value = DateUtils.getTodayString();

  function handlePeriodCalculation() {
    runSafeCalculation(resultPeriodBox, () => {
      const startVal = periodStartInput.value;
      const endVal = periodEndInput.value;

      if (!startVal || !endVal) {
        renderPlaceholder(resultPeriodBox, '開始日と終了日を入力すると結果がここに表示されます');
        return;
      }

      const res = PeriodCalculator.calculate(startVal, endVal);
      if (res.error) {
        renderError(resultPeriodBox, res.error);
        return;
      }

      resultPeriodBox.innerHTML = `
        <div class="result-card success">
          <span class="result-badge">期間計算結果</span>
          <div class="result-main">
            <span class="result-value">${DateUtils.escapeHTML(res.totalDays.toLocaleString())}</span>
            <span class="result-unit">日間（総日数）</span>
          </div>
          <div class="result-sub">
            <div class="result-row">
              <span>暦上の期間:</span>
              <strong>${DateUtils.escapeHTML(res.periodText)}</strong>
            </div>
            <div class="result-row">
              <span>期間:</span>
              <span>${DateUtils.escapeHTML(startVal)} 〜 ${DateUtils.escapeHTML(endVal)}</span>
            </div>
          </div>
        </div>`;
    });
  }

  btnCalcPeriod.addEventListener('click', handlePeriodCalculation);
  periodStartInput.addEventListener('input', handlePeriodCalculation);
  periodEndInput.addEventListener('input', handlePeriodCalculation);

  btnResetPeriod.addEventListener('click', () => {
    const currentToday = DateUtils.getTodayString();
    periodStartInput.value = currentToday;
    periodEndInput.value = currentToday;
    handlePeriodCalculation();
  });

  // ----------------------------------------------------
  // 5. 時間計算パネル
  // ----------------------------------------------------
  const timeStartInput = document.getElementById('time-start');
  const timeEndInput = document.getElementById('time-end');
  const timeNextDayCheckbox = document.getElementById('time-next-day');
  const btnCalcTime = document.getElementById('btn-calc-time');
  const btnResetTime = document.getElementById('btn-reset-time');
  const resultTimeBox = document.getElementById('result-time');

  function handleTimeCalculation() {
    runSafeCalculation(resultTimeBox, () => {
      const startVal = timeStartInput.value;
      const endVal = timeEndInput.value;
      const isNextDay = timeNextDayCheckbox.checked;

      if (!startVal || !endVal) {
        renderPlaceholder(resultTimeBox, '時刻を入力すると結果がここに表示されます');
        return;
      }

      const res = TimeCalculator.calculate(startVal, endVal, isNextDay);
      if (res.error) {
        renderError(resultTimeBox, res.error);
        return;
      }

      resultTimeBox.innerHTML = `
        <div class="result-card success">
          <span class="result-badge">経過時間</span>
          <div class="result-main">
            <span class="result-value">${DateUtils.escapeHTML(res.hours)}</span>
            <span class="result-unit">時間 ${DateUtils.escapeHTML(res.minutes)} 分</span>
          </div>
          <div class="result-sub">
            <div class="result-row">
              <span>合計分数:</span>
              <strong>${DateUtils.escapeHTML(res.totalMinutes.toLocaleString())} 分</strong>
            </div>
            <div class="result-row">
              <span>対象区間:</span>
              <span>${DateUtils.escapeHTML(startVal)} → ${isNextDay ? '翌日 ' : ''}${DateUtils.escapeHTML(endVal)}</span>
            </div>
          </div>
        </div>`;
    });
  }

  btnCalcTime.addEventListener('click', handleTimeCalculation);
  timeStartInput.addEventListener('input', handleTimeCalculation);
  timeEndInput.addEventListener('input', handleTimeCalculation);
  timeNextDayCheckbox.addEventListener('change', handleTimeCalculation);

  btnResetTime.addEventListener('click', () => {
    timeStartInput.value = '09:00';
    timeEndInput.value = '18:00';
    timeNextDayCheckbox.checked = false;
    handleTimeCalculation();
  });

  // 初期計算の実行
  handleDateCalculation();
  handlePeriodCalculation();
  handleTimeCalculation();
});
