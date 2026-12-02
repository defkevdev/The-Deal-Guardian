import type { Locale } from '../i18n/translations';
import type {
  ContractAnalysis,
  SplitContractCheckResult,
  SplitContractFinding,
  SplitSheetData,
} from '../types';

interface DeterministicSplitCheckParams {
  splitSheet: SplitSheetData;
  totalPublishing: number;
  totalMaster: number;
  contractText: string;
  analysis: ContractAnalysis | null;
  fileName?: string;
  locale: Locale;
}

const BUYOUT_REGEX =
  /(perpetuity|in\s+perpetuity|work[\s-]for[\s-]hire|all\s+right,?\s+title,?\s+and\s+interest|100%\s*(of\s*)?(all\s*)?(master|publishing|copyright)|ตลอดกาล|ตลอดชีพ|โอนลิขสิทธิ์ทั้งหมด|ซื้อขาด|永久|买断|雇佣作品|全部版权)/i;

const MASTER_ASSIGNMENT_REGEX =
  /(master\s*(recording|rights|ownership).*?(100%|exclusive|label|company|assign|transfer)|สิทธิ์เสียงบันทึก|ความเป็นเจ้าของ\s*master|โอนสิทธิ์\s*master|母带.*?(转让|归甲方|归公司|100%))/i;

const PUBLISHING_ASSIGNMENT_REGEX =
  /(publishing\s*(rights|share|ownership).*?(assign|transfer|100%|50%)|publisher\s*share|ลิขสิทธิ์\s*publishing|สิทธิ์คำร้อง|词曲版权.*?(转让|分配|归))/i;

const ROYALTY_CAP_REGEX =
  /(\b\d{1,2}\s*%\s*(of\s*)?(net|gross|royalty|master|publishing|producer)|points?\b|ส่วนแบ่ง\s*\d{1,2}\s*%|分成\s*\d{1,2}\s*%)/gi;

export function buildDeterministicSplitCheck({
  splitSheet,
  totalPublishing,
  totalMaster,
  contractText,
  analysis,
  fileName,
  locale,
}: DeterministicSplitCheckParams): SplitContractCheckResult {
  const findings: SplitContractFinding[] = [];
  const pubValid = Math.abs(totalPublishing - 100) < 0.01;
  const masterValid = Math.abs(totalMaster - 100) < 0.01;

  const combinedText = [
    contractText,
    analysis?.verdictSummary,
    analysis?.pillars?.ownershipAndRights?.summary,
    analysis?.pillars?.moneyAndDeductions?.summary,
    ...(analysis?.redFlags ?? []).map((f) => `${f.title} ${f.clauseReference} ${f.explanation}`),
    ...(analysis?.yellowFlags ?? []).map((f) => `${f.title} ${f.clauseReference} ${f.explanation}`),
  ]
    .filter(Boolean)
    .join('\n');

  const sourceLabel = analysis
    ? fileName
      ? `${fileName}`
      : locale === 'th'
      ? 'ผลวิเคราะห์สัญญาที่สแกนไว้'
      : locale === 'zh'
      ? '已扫描的合约分析结果'
      : 'Scanned Contract Analysis'
    : fileName
    ? fileName
    : locale === 'th'
    ? 'ข้อความสัญญาที่วางไว้'
    : locale === 'zh'
    ? '粘贴的合约文本'
    : 'Pasted Contract Text';

  // 1. Totals Validation (100% Check)
  if (!pubValid || !masterValid) {
    findings.push({
      status: 'conflict',
      title:
        locale === 'th'
          ? 'ยอดรวม % ใน Split Sheet ยังไม่ครบ 100%'
          : locale === 'zh'
          ? 'Split Sheet 比例总计未达到 100%'
          : 'Split Sheet Totals Do Not Equal 100%',
      contractClause:
        locale === 'th'
          ? 'มาตรฐานการจดแจ้งสิทธิ์และแบ่งรายได้ (PRO / Distributor)'
          : locale === 'zh'
          ? '版权登记与结算基础要求（PRO / 发行商）'
          : 'PRO & Distributor Royalty Allocation Standard',
      splitComparison: `Publishing: ${totalPublishing.toFixed(1)}% · Master: ${totalMaster.toFixed(1)}%`,
      recommendation:
        locale === 'th'
          ? 'ปรับสัดส่วน Publishing และ Master ให้รวมกันได้ฝั่งละ 100.0% เต็มก่อนนำไปเทียบหรือส่งให้ค่าย/ผู้จัดจำหน่าย'
          : locale === 'zh'
          ? '请先将 Publishing 和 Master 的各自总比例调整为精确的 100.0%，再提交给厂牌或发行平台。'
          : 'Adjust both Publishing and Master totals to exactly 100.0% before executing alongside any label or distribution deal.',
    });
  } else {
    findings.push({
      status: 'aligned',
      title:
        locale === 'th'
          ? 'ผลรวมสัดส่วน Publishing และ Master ครบ 100% สมบูรณ์'
          : locale === 'zh'
          ? 'Publishing 与 Master 比例均已达到 100%'
          : 'Publishing & Master Totals Equal 100%',
      contractClause:
        locale === 'th'
          ? 'ความครบถ้วนของตารางแบ่งสิทธิ์'
          : locale === 'zh'
          ? '分成表结构校验'
          : 'Split Table Integrity Check',
      splitComparison: `Publishing: 100.0% · Master: 100.0% (${splitSheet.collaborators.length})`,
      recommendation:
        locale === 'th'
          ? 'โครงสร้างตัวเลขรวมพร้อมสำหรับการตรวจสอบเทียบข้อสัญญาแล้ว'
          : locale === 'zh'
          ? '分成表基础比例已完整，可直接与合约权益条款对照核验。'
          : 'Totals are mathematically balanced and ready for distributor/PRO filing.',
    });
  }

  // 2. Ownership Buyout / Master Conflict
  const hasMasterHolders = splitSheet.collaborators.some((c) => c.masterShare > 0);
  if (BUYOUT_REGEX.test(combinedText) || MASTER_ASSIGNMENT_REGEX.test(combinedText)) {
    findings.push({
      status: hasMasterHolders ? 'conflict' : 'warning',
      title:
        locale === 'th'
          ? 'ตรวจพบเงื่อนไขโอนสิทธิ์ / ยึดครอง Master ในสัญญา'
          : locale === 'zh'
          ? '合约中检测到母带权益转让 / 买断条款'
          : 'Contract Claims Broad or Perpetual Master Ownership',
      contractClause:
        locale === 'th'
          ? 'พบร่องรอยเงื่อนไข In Perpetuity / Work-for-Hire หรือการโอนสิทธิ์ Master ในสัญญา'
          : locale === 'zh'
          ? '合约文本中存在永久有效 (In Perpetuity)、雇佣作品 (Work-for-Hire) 或母带转让条款'
          : 'Contract text references In Perpetuity, Work-for-Hire, or Master ownership transfer',
      splitComparison:
        locale === 'th'
          ? `ใบ Split Sheet ของคุณกำหนดให้ทีมครีเอเตอร์ถือ Master รวม ${totalMaster.toFixed(1)}%`
          : locale === 'zh'
          ? `您当前的 Split Sheet 为创作者团队保留了合计 ${totalMaster.toFixed(1)}% 的 Master 权益`
          : `Your Split Sheet allocates ${totalMaster.toFixed(1)}% Master ownership among listed collaborators`,
      recommendation:
        locale === 'th'
          ? 'ขัดแย้งกันโดยตรงหากสัญญายึด Master 100% ไปเป็นของค่าย/ลูกค้า: ให้แยกระบุให้ชัดว่าค่ายถือสิทธิ์ Master ส่วนผู้ร่วมงานแบ่งเฉพาะ Artist/Producer Royalty หรือแก้สัญญาให้คืนสิทธิ์ตาม Split Sheet นี้'
          : locale === 'zh'
          ? '若合约将 100% Master 买断归对方所有，则与本分成表存在直接冲突：请在合约中明确拆分“版税分配比例”与“母带所有权”，或要求按 Split Sheet 保留创作者母带份额。'
          : 'Direct conflict if the contract vests 100% Master ownership in the counterparty: clarify in writing whether these percentages apply to Artist/Producer net receipts or amend the contract to preserve collaborator Master ownership.',
    });
  } else {
    findings.push({
      status: 'aligned',
      title:
        locale === 'th'
          ? 'ไม่พบเงื่อนไขยึด Master แบบ Work-for-Hire ตลอดกาลขัดแย้งชัดเจน'
          : locale === 'zh'
          ? '未检测到明显冲突的永久母带买断条款'
          : 'No Explicit Perpetual Buyout Detected Against Master Splits',
      contractClause:
        locale === 'th'
          ? 'ตรวจสอบเงื่อนไข Ownership & Rights จากข้อมูลสัญญาที่มี'
          : locale === 'zh'
          ? '基于当前提供的合约文本/分析检查版权条款'
          : 'Ownership & Rights review across provided contract context',
      splitComparison:
        locale === 'th'
          ? `จัดสรร Master ${totalMaster.toFixed(1)}% ให้ผู้ร่วมงาน ${splitSheet.collaborators.length} ราย`
          : locale === 'zh'
          ? `已将 ${totalMaster.toFixed(1)}% Master 分配给 ${splitSheet.collaborators.length} 位合作者`
          : `${totalMaster.toFixed(1)}% Master allocated across ${splitSheet.collaborators.length} collaborators`,
      recommendation:
        locale === 'th'
          ? 'แนะนำให้แนบใบ Split Sheet นี้เป็นภาคผนวก (Exhibit A) ท้ายสัญญาหลักเพื่อความชัดเจน'
          : locale === 'zh'
          ? '建议将本 Split Sheet 作为主合约的附件（Exhibit A）一并签署，避免日后理解分歧。'
          : 'Attach this Split Sheet as Exhibit A to the main agreement so every party signs off on identical numbers.',
    });
  }

  // 3. Publishing Assignment Check
  if (PUBLISHING_ASSIGNMENT_REGEX.test(combinedText)) {
    findings.push({
      status: 'warning',
      title:
        locale === 'th'
          ? 'สัญญามีข้อกำหนดเกี่ยวกับสิทธิ์ Publishing ที่ต้องเทียบตัวเลขให้ตรง'
          : locale === 'zh'
          ? '合约包含 Publishing 权益分配条款，需核对比例一致性'
          : 'Contract Contains Specific Publishing Allocation Terms',
      contractClause:
        locale === 'th'
          ? 'พบการกล่าวถึงสิทธิ์ Publishing / คำร้อง-ทำนองในสัญญา'
          : locale === 'zh'
          ? '合约提及 Publishing（词曲版权）分配或转让条件'
          : 'Contract mentions Publishing share or publisher assignment clauses',
      splitComparison: splitSheet.collaborators
        .map((c, i) => `${c.name.trim() || `#${i + 1}`} (${c.role}): Pub ${c.publishingShare}%`)
        .join(' · '),
      recommendation:
        locale === 'th'
          ? 'ตรวจสอบว่าส่วนแบ่ง Publishing ของศิลปิน/ผู้แต่งเพลงใน Split Sheet สอดคล้องกับเงื่อนไข Co-Publishing หรือ Admin Fee ในสัญญา และอย่าลืมระบุรหัส PRO/IPI'
          : locale === 'zh'
          ? '请确认每位词曲作者的 Publishing 比例是否受限于合约中的联合出版 (Co-Publishing) 或管理费条款，并补充 PRO/IPI 编号。'
          : 'Verify whether any Co-Publishing or Administration split in the contract reduces the Writer/Publisher shares entered here, and include PRO/IPI numbers.',
    });
  }

  // 4. Role & Percentage Mentions Check (Producer / Mix / Percentages)
  const percentMatches = combinedText.match(ROYALTY_CAP_REGEX) ?? [];
  const producerRow = splitSheet.collaborators.find((c) =>
    /producer|beat/i.test(c.role)
  );
  if (percentMatches.length > 0 && producerRow) {
    findings.push({
      status: 'warning',
      title:
        locale === 'th'
          ? `ตรวจสอบตัวเลข % ในสัญญากับบทบาท Producer (${producerRow.name.trim() || producerRow.role})`
          : locale === 'zh'
          ? `核对合约中的百分比与制作人 (${producerRow.name.trim() || producerRow.role}) 分成`
          : `Cross-Check Contract Percentages for ${producerRow.name.trim() || producerRow.role}`,
      contractClause:
        locale === 'th'
          ? `พบตัวเลขอัตราส่วนแบ่งในสัญญา: ${percentMatches.slice(0, 4).join(', ')}`
          : locale === 'zh'
          ? `合约中出现的比例数值：${percentMatches.slice(0, 4).join('、')}`
          : `Contract references percentage figures: ${percentMatches.slice(0, 4).join(', ')}`,
      splitComparison: `Publishing: ${producerRow.publishingShare}% · Master: ${producerRow.masterShare}%`,
      recommendation:
        locale === 'th'
          ? 'เทียบสัดส่วน Master ของ Producer/Beatmaker ว่าคำนวณจากยอด Net Receipts หรือ Gross (PPD) ให้ตรงกับคำนิยามในสัญญา'
          : locale === 'zh'
          ? '请核实制作人的 Master 分成比例是基于净收入 (Net Receipts) 还是批发价 (PPD)，确保与合约定义一致。'
          : 'Confirm whether Producer Master points in the contract are calculated off Net Receipts or PPD, and note that clearly in the Split Sheet notes.',
    });
  }

  const hasConflict = findings.some((f) => f.status === 'conflict');
  const hasWarning = findings.some((f) => f.status === 'warning');
  const overallStatus = hasConflict ? 'conflict' : hasWarning ? 'warning' : 'aligned';

  const summary =
    locale === 'th'
      ? overallStatus === 'conflict'
        ? 'พบจุดที่สัดส่วนใน Split Sheet อาจขัดแย้งกับข้อสัญญา แนะนำให้ปรับตัวเลขหรือเจรจาแก้ข้อสัญญาก่อนลงนาม'
        : overallStatus === 'warning'
        ? 'สัดส่วนโดยรวมใช้งานได้ แต่มีเงื่อนไขในสัญญาที่ควรตรวจสอบรายละเอียดเพิ่มเติมให้ตรงกัน'
        : 'สัดส่วน Publishing / Master ใน Split Sheet สอดคล้องกับข้อมูลสัญญาเบื้องต้นและรวมครบ 100% แล้ว'
      : locale === 'zh'
      ? overallStatus === 'conflict'
        ? '检测到 Split Sheet 分成与合约条款可能存在冲突，建议先核对修改比例或调整合约措辞后再签署。'
        : overallStatus === 'warning'
        ? '整体分成结构合理，但合约中有部分条款需进一步与分成表细节核实一致。'
        : 'Split Sheet 中的 Publishing 与 Master 分成均达 100%，且与当前合约条件基本一致。'
      : overallStatus === 'conflict'
      ? 'Potential conflict detected between your Split Sheet percentages and contract terms. Resolve discrepancies before signing.'
      : overallStatus === 'warning'
      ? 'Splits are balanced, but specific contract clauses warrant double-checking against these allocations.'
      : 'Your Publishing & Master splits total 100% and appear aligned with the provided contract terms.';

  return {
    overallStatus,
    summary,
    findings,
    sourceLabel,
  };
}
