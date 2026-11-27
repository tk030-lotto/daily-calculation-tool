/**
 * 日常計算ツール - 日付計算モジュール (js/dateCalc.js)
 */
(function(root) {
  const DateUtils = (typeof module !== 'undefined' && module.exports)
    ? require('./utils.js')
    : root.DateUtils;

  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
  const MAX_DAYS = 3650000;

  const DateCalculator = {
    /**
     * 基準日から指定日数後/前の日付を計算
     * @param {string} baseStr - 基準日 (YYYY-MM-DD)
     * @param {number|string} daysCount - 日数 (0以上3,650,000以下の整数)
     * @param {string} direction - 'after' (後) または 'before' (前)
     * @returns {object} 計算結果またはエラー
     */
    calculate(baseStr, daysCount, direction = 'after') {
      const base = DateUtils.parseDate(baseStr);
      if (!base) {
        return { error: '基準日を正しい日付で入力してください。' };
      }

      if (
        daysCount === '' ||
        daysCount === null ||
        daysCount === undefined ||
        (typeof daysCount === 'string' && daysCount.trim() === '')
      ) {
        return { error: '日数は0以上の整数を入力してください。' };
      }

      const daysNum = Number(daysCount);
      if (!Number.isFinite(daysNum) || daysNum < 0 || !Number.isInteger(daysNum)) {
        return { error: '日数は0以上の整数を入力してください。' };
      }

      if (daysNum > MAX_DAYS) {
        return { error: '日数は3,650,000以下の整数を入力してください。' };
      }

      if (direction !== 'after' && direction !== 'before') {
        return { error: '計算方向は「後」または「前」を指定してください。' };
      }

      const baseDays = DateUtils.toDays(base.year, base.month, base.day);
      const targetDays = direction === 'after' ? baseDays + daysNum : baseDays - daysNum;
      const target = DateUtils.fromDays(targetDays);
      if (!target) {
        return { error: '計算結果の日付が有効範囲（0001-01-01〜9999-12-31）を超えています。' };
      }

      // 曜日計算 (UTCエポックからの曜日)
      // 1970-01-01 は木曜日 (index 4)
      const dayOfWeekIndex = ((((targetDays + 4) % 7) + 7) % 7);
      const weekday = WEEKDAYS[dayOfWeekIndex];

      const dateString = DateUtils.formatDate(target.year, target.month, target.day);
      const formattedJapanese = `${target.year}年${target.month}月${target.day}日 (${weekday})`;

      return {
        dateString,
        formattedJapanese,
        year: target.year,
        month: target.month,
        day: target.day,
        weekday
      };
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DateCalculator;
  } else {
    root.DateCalculator = DateCalculator;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
