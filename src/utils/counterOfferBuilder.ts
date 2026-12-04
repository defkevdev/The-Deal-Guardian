import type { Locale } from '../i18n/translations';
import type { CounterOfferItem, CounterOfferTone } from '../types';

export interface BuildClauseCounterOfferParams {
  clauseTitle: string;
  clauseReference: string;
  explanation: string;
  impact?: string;
  counterOfferStrategy?: CounterOfferItem[];
  tone: CounterOfferTone;
  locale: Locale;
}

function findMatchingStrategy(
  clauseTitle: string,
  clauseReference: string,
  explanation: string,
  strategy?: CounterOfferItem[]
): CounterOfferItem | undefined {
  if (!strategy || strategy.length === 0) return undefined;
  const targetTokens = `${clauseTitle} ${clauseReference} ${explanation}`
    .toLowerCase()
    .split(/[^a-z0-9\u0E00-\u0E7F\u4E00-\u9FFF]+/)
    .filter((w) => w.length >= 3);

  let bestItem: CounterOfferItem | undefined;
  let bestScore = 0;

  for (const item of strategy) {
    const haystack = `${item.topic} ${item.currentTerm} ${item.recommendedCounter}`.toLowerCase();
    let score = 0;
    for (const token of targetTokens) {
      if (haystack.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestScore > 0 ? bestItem : undefined;
}

function cleanField(value?: string): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '-' || trimmed === '—' || trimmed === 'N/A') return '';
  return trimmed;
}

export function buildClauseCounterOffer({
  clauseTitle,
  clauseReference,
  explanation,
  impact,
  counterOfferStrategy,
  tone,
  locale,
}: BuildClauseCounterOfferParams): string {
  const cleanTitle = cleanField(clauseTitle);
  const cleanRef = cleanField(clauseReference);
  const cleanExplanation = cleanField(explanation);
  const cleanImpact = cleanField(impact);

  const matched = findMatchingStrategy(
    cleanTitle,
    cleanRef,
    cleanExplanation,
    counterOfferStrategy
  );
  const strategyLine = cleanField(matched?.recommendedCounter);

  const displayTitle =
    cleanTitle ||
    (locale === 'en'
      ? 'this clause'
      : locale === 'zh'
      ? '该条款'
      : 'ข้อสัญญานี้');

  const refSuffix =
    cleanRef && cleanRef.toLowerCase() !== cleanTitle.toLowerCase()
      ? locale === 'zh'
        ? `（${cleanRef}）`
        : ` (${cleanRef})`
      : '';

  if (locale === 'en') {
    const header = cleanTitle
      ? `Regarding "${displayTitle}"${refSuffix}:`
      : cleanRef
      ? `Regarding clause ${cleanRef}:`
      : `Regarding ${displayTitle}:`;

    if (tone === 'compromise') {
      const reasonSentence = cleanExplanation
        ? `Because this clause currently creates asymmetric risk (${cleanExplanation}), could we adjust it with clearer boundaries, mutual approval, and a reasonable fixed cap or timeframe?`
        : `Because this clause currently creates asymmetric risk for the creator, could we adjust it with clearer boundaries, mutual written approval, and a reasonable fixed cap or timeframe?`;

      return [
        header,
        `We appreciate the overall structure of the agreement and would like to propose a balanced middle-ground adjustment here.`,
        strategyLine
          ? `Specifically, we suggest revising this clause to: ${strategyLine}`
          : reasonSentence,
        `This keeps the partnership smooth for both teams while giving us baseline clarity before signing.`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      const impactClause = cleanImpact ? ` (${cleanImpact})` : '';
      return [
        header,
        `As currently drafted, we cannot sign this provision as-is due to significant rights/financial exposure${impactClause}.`,
        strategyLine
          ? `To proceed, this clause must be amended to reflect standard artist protections: ${strategyLine}`
          : `We require removing perpetual or unilateral obligations here and replacing them with explicit written-consent requirements, transparent accounting, and clearly capped terms.`,
        `Please send over revised wording reflecting this protection so we can finalize the agreement.`,
      ].join('\n\n');
    }

    const mpHeader = cleanTitle
      ? `Regarding "${displayTitle}"${refSuffix} — Master & Publishing Revision:`
      : cleanRef
      ? `Regarding clause ${cleanRef} — Master & Publishing Revision:`
      : `Master & Publishing Revision:`;

    return [
      mpHeader,
      `Before signing, we need to clarify and rebalance Master Recording and Publishing ownership splits in this section.`,
      strategyLine
        ? `Proposed structure: ${strategyLine}`
        : `All underlying Publishing (lyrics & melody) should remain 100% with the creators/writers unless separately agreed in a written Split Sheet, and any Master license should be time-limited (e.g., 5–7 years with reversion) or reflect a fair 50/50 net-receipts split rather than a perpetual buyout.`,
      `Please update the Master & Publishing schedule to match our agreed Split Sheet prior to execution.`,
    ].join('\n\n');
  }

  if (locale === 'zh') {
    const header = cleanTitle
      ? `关于“${displayTitle}”${refSuffix}：`
      : cleanRef
      ? `关于条款（${cleanRef}）：`
      : `关于${displayTitle}：`;

    if (tone === 'compromise') {
      const reasonSentence = cleanExplanation
        ? `由于现行表述可能带来不对等风险（${cleanExplanation}），建议补充更明确的权限边界、双方书面确认机制以及合理的期限/上限。`
        : `由于现行表述可能对创作者权益带来不对等风险，建议补充更明确的权限边界、双方书面确认机制以及合理的期限与保护上限。`;

      return [
        header,
        `我们非常认可双方合作的整体框架，希望就该条款提出一个兼顾双方利益的折中修改方案。`,
        strategyLine
          ? `具体建议将该条款调整为：${strategyLine}`
          : reasonSentence,
        `这样既能保障贵方推进项目，也能让我们安心签署合作协议。`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      const impactClause = cleanImpact ? `（${cleanImpact}）` : '';
      return [
        header,
        `按当前文本条款，该项会对创作者权益造成较大风险${impactClause}，我们暂无法按原样签署。`,
        strategyLine
          ? `为保障底线权益，需将该条款明确修改为：${strategyLine}`
          : `我们要求删除其中的永久授权、单方面决定或隐性扣费表述，改为需事先书面同意、结算透明且设有明确期限与保护上限的条款。`,
        `请协助提供修订后的正式条款文本，以便我们继续推进签约流程。`,
      ].join('\n\n');
    }

    const mpHeader = cleanTitle
      ? `关于“${displayTitle}”${refSuffix}—— Master 与 Publishing 比例修改建议：`
      : cleanRef
      ? `关于条款（${cleanRef}）—— Master 与 Publishing 比例修改建议：`
      : `关于 Master 与 Publishing 比例修改建议：`;

    return [
      mpHeader,
      `在正式签署前，我们需要重新明确本条款中关于录音母带 (Master) 与词曲版权 (Publishing) 的归属与分成比例。`,
      strategyLine
        ? `建议调整为：${strategyLine}`
        : `词曲版权 (Publishing) 原则上应 100% 保留给词曲创作者本人（除非另有书面协议）；录音母带 (Master) 若非永久买断，建议改为限时授权（例如 5–7 年后归还版权）或按净收益 50/50 公平分配。`,
      `请将该条款中的 Master 与 Publishing 权益说明同步修改为与双方确认的 Split Sheet 一致。`,
    ].join('\n\n');
  }

  // Thai default
  const header = cleanTitle
    ? `ประเด็น "${displayTitle}"${refSuffix}:`
    : cleanRef
    ? `ประเด็น (${cleanRef}):`
    : `ประเด็น${displayTitle}:`;

  if (tone === 'compromise') {
    const reasonSentence = cleanExplanation
      ? `เนื่องจากเงื่อนไขเดิมมีความเสี่ยงค่อนข้างสูงต่อฝั่งศิลปิน (${cleanExplanation}) จึงขอปรับให้มีกรอบระยะเวลาชัดเจนและขอความยินยอมร่วมกันเป็นลายลักษณ์อักษรแทนครับ/ค่ะ`
      : `เนื่องจากเงื่อนไขเดิมอาจสร้างความเสี่ยงต่อฝั่งศิลปินโดยไม่จำเป็น จึงขอปรับให้มีกรอบระยะเวลาชัดเจนและขอความยินยอมร่วมกันเป็นลายลักษณ์อักษรแทนครับ/ค่ะ`;

    return [
      header,
      `ทางเรายินดีร่วมงานกับทางทีมครับ/ค่ะ แต่ขอเสนอปรับเงื่อนไขในข้อนี้แบบพบกันครึ่งทางเพื่อให้ทั้งสองฝ่ายทำงานร่วมกันได้อย่างสบายใจ`,
      strategyLine
        ? `ข้อเสนอปรับแก้: ${strategyLine}`
        : reasonSentence,
      `หากปรับข้อความตามแนวทางนี้ ทางเราพร้อมเดินหน้าเซ็นสัญญาต่อทันทีครับ/ค่ะ`,
    ].join('\n\n');
  }

  if (tone === 'protective') {
    const impactClause = cleanImpact ? ` (${cleanImpact})` : '';
    return [
      header,
      `ตามร่างสัญญาฉบับนี้ ทางเราไม่สามารถลงนามในข้อดังกล่าวตามข้อความเดิมได้ เนื่องจากกระทบต่อสิทธิ์และผลตอบแทนของศิลปินโดยตรง${impactClause}`,
      strategyLine
        ? `จึงขอให้แก้ไขข้อสัญญานี้เป็น: ${strategyLine}`
        : `ขอให้ตัดเงื่อนไขที่ผูกมัดตลอดกาล หรือการหักค่าใช้จ่าย/ตัดสิทธิ์ฝ่ายเดียวออกทั้งหมด และระบุให้ชัดเจนว่าต้องได้รับความยินยอมเป็นลายลักษณ์อักษรพร้อมกำหนดเพดานความรับผิดและระยะเวลาสิ้นสุดสัญญา`,
      `รบกวนทางทีมส่งร่างที่ปรับแก้เงื่อนไขคุ้มครองสิทธิ์ส่วนนี้กลับมาให้ตรวจสอบก่อนลงนามครับ/ค่ะ`,
    ].join('\n\n');
  }

  const mpHeader = cleanTitle
    ? `ประเด็น "${displayTitle}"${refSuffix} — ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`
    : cleanRef
    ? `ประเด็น (${cleanRef}) — ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`
    : `ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`;

  return [
    mpHeader,
    `ก่อนลงนามในสัญญา ทางเราขอเจรจาปรับแก้สัดส่วนความเป็นเจ้าของและส่วนแบ่งรายได้ฝั่ง Master และ Publishing ให้ชัดเจนและเป็นธรรมมากขึ้น`,
    strategyLine
      ? `แนวทางที่เสนอ: ${strategyLine}`
      : `ขอเสนอให้สิทธิ์ Publishing (คำร้อง/ทำนอง) 100% ยังคงเป็นของผู้แต่งเพลงตามใบ Split Sheet ที่ตกลงกันไว้ ส่วนสิทธิ์ Master (ไฟล์เสียงบันทึก) ขอปรับจากการโอนสิทธิ์ตลอดกาลเป็นสัญญาอนุญาตใช้สิทธิ์แบบมีระยะเวลา (เช่น 5–7 ปีแล้วคืนสิทธิ์) หรือแบ่งรายได้สุทธิ 50/50 อย่างชัดเจน`,
    `รบกวนปรับเงื่อนไข Master และ Publishing ในสัญญานี้ให้สอดคล้องกับ Split Sheet ที่ทีมงานตกลงร่วมกันครับ/ค่ะ`,
  ].join('\n\n');
}
