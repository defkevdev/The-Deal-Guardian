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

export function buildClauseCounterOffer({
  clauseTitle,
  clauseReference,
  explanation,
  impact,
  counterOfferStrategy,
  tone,
  locale,
}: BuildClauseCounterOfferParams): string {
  const matched = findMatchingStrategy(clauseTitle, clauseReference, explanation, counterOfferStrategy);
  const refPart = clauseReference?.trim() ? clauseReference.trim() : clauseTitle;
  const strategyLine = matched?.recommendedCounter?.trim();

  if (locale === 'en') {
    if (tone === 'compromise') {
      return [
        `Regarding "${clauseTitle}" (${refPart}):`,
        `We appreciate the overall structure of the agreement and would like to propose a balanced middle-ground adjustment here.`,
        strategyLine
          ? `Specifically, we suggest revising this clause to: ${strategyLine}`
          : `Because this clause currently creates asymmetric risk (${explanation.trim()}), could we adjust it with clearer boundaries, mutual approval, and a reasonable fixed cap or timeframe?`,
        `This keeps the partnership smooth for both teams while giving us baseline clarity before signing.`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      return [
        `Regarding "${clauseTitle}" (${refPart}):`,
        `As currently drafted, we cannot sign this provision as-is due to significant rights/financial exposure${impact ? ` (${impact.trim()})` : ''}.`,
        strategyLine
          ? `To proceed, this clause must be amended to reflect standard artist protections: ${strategyLine}`
          : `We require removing perpetual or unilateral obligations here and replacing them with explicit written-consent requirements, transparent accounting, and clearly capped terms.`,
        `Please send over revised wording reflecting this protection so we can finalize the agreement.`,
      ].join('\n\n');
    }

    return [
      `Regarding "${clauseTitle}" (${refPart}) — Master & Publishing Revision:`,
      `Before signing, we need to clarify and rebalance Master Recording and Publishing ownership splits in this section.`,
      strategyLine
        ? `Proposed structure: ${strategyLine}`
        : `All underlying Publishing (lyrics & melody) should remain 100% with the creators/writers unless separately agreed in a written Split Sheet, and any Master license should be time-limited (e.g., 5–7 years with reversion) or reflect a fair 50/50 net-receipts split rather than a perpetual buyout.`,
      `Please update the Master & Publishing schedule to match our agreed Split Sheet prior to execution.`,
    ].join('\n\n');
  }

  if (locale === 'zh') {
    if (tone === 'compromise') {
      return [
        `关于“${clauseTitle}”（${refPart}）：`,
        `我们非常认可双方合作的整体框架，希望就该条款提出一个兼顾双方利益的折中修改方案。`,
        strategyLine
          ? `具体建议将该条款调整为：${strategyLine}`
          : `由于现行表述可能带来不对等风险（${explanation.trim()}），建议补充更明确的权限边界、双方书面确认机制以及合理的期限/上限。`,
        `这样既能保障贵方推进项目，也能让我们安心签署合作协议。`,
      ].join('\n\n');
    }

    if (tone === 'protective') {
      return [
        `关于“${clauseTitle}”（${refPart}）：`,
        `按当前文本条款，该项会对创作者权益造成较大风险${impact ? `（${impact.trim()}）` : ''}，我们暂无法按原样签署。`,
        strategyLine
          ? `为保障底线权益，需将该条款明确修改为：${strategyLine}`
          : `我们要求删除其中的永久授权、单方面决定或隐性扣费表述，改为需事先书面同意、结算透明且设有明确期限与保护上限的条款。`,
        `请协助提供修订后的正式条款文本，以便我们继续推进签约流程。`,
      ].join('\n\n');
    }

    return [
      `关于“${clauseTitle}”（${refPart}）—— Master 与 Publishing 比例修改建议：`,
      `在正式签署前，我们需要重新明确本条款中关于录音母带 (Master) 与词曲版权 (Publishing) 的归属与分成比例。`,
      strategyLine
        ? `建议调整为：${strategyLine}`
        : `词曲版权 (Publishing) 原则上应 100% 保留给词曲创作者本人（除非另有书面协议）；录音母带 (Master) 若非永久买断，建议改为限时授权（例如 5–7 年后归还版权）或按净收益 50/50 公平分配。`,
      `请将该条款中的 Master 与 Publishing 权益说明同步修改为与双方确认的 Split Sheet 一致。`,
    ].join('\n\n');
  }

  // Thai default
  if (tone === 'compromise') {
    return [
      `ประเด็น "${clauseTitle}" (${refPart}):`,
      `ทางเรายินดีร่วมงานกับทางทีมครับ/ค่ะ แต่ขอเสนอปรับเงื่อนไขในข้อนี้แบบพบกันครึ่งทางเพื่อให้ทั้งสองฝ่ายทำงานร่วมกันได้อย่างสบายใจ`,
      strategyLine
        ? `ข้อเสนอปรับแก้: ${strategyLine}`
        : `เนื่องจากเงื่อนไขเดิมมีความเสี่ยงค่อนข้างสูงต่อฝั่งศิลปิน (${explanation.trim()}) จึงขอปรับให้มีกรอบระยะเวลาชัดเจนและขอความยินยอมร่วมกันเป็นลายลักษณ์อักษรแทนครับ/ค่ะ`,
      `หากปรับข้อความตามแนวทางนี้ ทางเราพร้อมเดินหน้าเซ็นสัญญาต่อทันทีครับ/ค่ะ`,
    ].join('\n\n');
  }

  if (tone === 'protective') {
    return [
      `ประเด็น "${clauseTitle}" (${refPart}):`,
      `ตามร่างสัญญาฉบับนี้ ทางเราไม่สามารถลงนามในข้อดังกล่าวตามข้อความเดิมได้ เนื่องจากกระทบต่อสิทธิ์และผลตอบแทนของศิลปินโดยตรง${impact ? ` (${impact.trim()})` : ''}`,
      strategyLine
        ? `จึงขอให้แก้ไขข้อสัญญานี้เป็น: ${strategyLine}`
        : `ขอให้ตัดเงื่อนไขที่ผูกมัดตลอดกาล หรือการหักค่าใช้จ่าย/ตัดสิทธิ์ฝ่ายเดียวออกทั้งหมด และระบุให้ชัดเจนว่าต้องได้รับความยินยอมเป็นลายลักษณ์อักษรพร้อมกำหนดเพดานความรับผิดและระยะเวลาสิ้นสุดสัญญา`,
      `รบกวนทางทีมส่งร่างที่ปรับแก้เงื่อนไขคุ้มครองสิทธิ์ส่วนนี้กลับมาให้ตรวจสอบก่อนลงนามครับ/ค่ะ`,
    ].join('\n\n');
  }

  return [
    `ประเด็น "${clauseTitle}" (${refPart}) — ขอปรับสัดส่วนสิทธิ์ Master & Publishing:`,
    `ก่อนลงนามในสัญญา ทางเราขอเจรจาปรับแก้สัดส่วนความเป็นเจ้าของและส่วนแบ่งรายได้ฝั่ง Master และ Publishing ให้ชัดเจนและเป็นธรรมมากขึ้น`,
    strategyLine
      ? `แนวทางที่เสนอ: ${strategyLine}`
      : `ขอเสนอให้สิทธิ์ Publishing (คำร้อง/ทำนอง) 100% ยังคงเป็นของผู้แต่งเพลงตามใบ Split Sheet ที่ตกลงกันไว้ ส่วนสิทธิ์ Master (ไฟล์เสียงบันทึก) ขอปรับจากการโอนสิทธิ์ตลอดกาลเป็นสัญญาอนุญาตใช้สิทธิ์แบบมีระยะเวลา (เช่น 5–7 ปีแล้วคืนสิทธิ์) หรือแบ่งรายได้สุทธิ 50/50 อย่างชัดเจน`,
    `รบกวนปรับเงื่อนไข Master และ Publishing ในสัญญานี้ให้สอดคล้องกับ Split Sheet ที่ทีมงานตกลงร่วมกันครับ/ค่ะ`,
  ].join('\n\n');
}
