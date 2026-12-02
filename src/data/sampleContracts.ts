import type { Locale } from '../i18n/translations';

export type SampleContractQuality = 'good' | 'bad';

export interface SampleContract {
  id: string;
  quality: SampleContractQuality;
  category: string;
  title: string;
  summary: string;
  text: string;
}

export const GOOD_SAMPLE_CONTRACTS: SampleContract[] = [
  {
    id: 'good-indie-distribution',
    quality: 'good',
    category: 'Music Distribution',
    title: 'สัญญาฝากจัดจำหน่ายเพลงอิสระ (Artist ถือ Master 100%)',
    summary: 'แบ่งรายได้ 85/15 ศิลปินเป็นเจ้าของสิทธิ์ 100% สัญญา 3 ปี ดึงเพลงคืนได้และจ่ายตรง Net-30',
    text: `สัญญาอนุญาตจัดจำหน่ายเพลงดิจิทัลอิสระ (ฉบับเป็นธรรมต่อศิลปิน)

1. กรรมสิทธิ์ในมาสเตอร์และลิขสิทธิ์: ศิลปินยังคงถือกรรมสิทธิ์ 100% ในบันทึกเสียงต้นฉบับ (Master Recordings) คำร้องทำนอง ภาพปก และสิทธิข้างเคียงทั้งหมดทั่วโลก ไม่มีข้อความใดในสัญญานี้ที่เป็นการโอนกรรมสิทธิ์ให้แก่ผู้จัดจำหน่าย
2. การอนุญาตใช้สิทธิและระยะเวลา: ศิลปินอนุญาตให้ผู้จัดจำหน่ายมีสิทธิจัดจำหน่ายในรูปแบบดิจิทัลแต่เพียงผู้เดียวแบบจำกัดเฉพาะระยะเวลา 3 ปี นับจากวันเผยแพร่เชิงพาณิชย์ครั้งแรก ไม่มีการต่อสัญญาอัตโนมัติ การขยายระยะเวลาใดๆ ต้องได้รับความยินยอมเป็นลายลักษณ์อักษรจากศิลปินล่วงหน้าอย่างน้อย 30 วันก่อนครบกำหนด
3. การแบ่งรายได้และบัญชี: ศิลปินจะได้รับส่วนแบ่ง 85% ของรายรับสุทธิ (Net Receipts) ที่เรียกเก็บได้จากแพลตฟอร์มสตรีมมิง (Spotify, Apple Music, YouTube, TikTok) และผู้จัดจำหน่ายหักส่วนแบ่ง 15% โดยไม่มีการหักกลบข้ามโปรเจกต์ (No Cross-Collateralization) และจัดส่งรายงานพร้อมโอนเงินเป็นรายเดือนภายใน 30 วัน (Net-30) โดยมีขั้นต่ำการถอนเพียง 1,500 บาท
4. ความโปร่งใสและการตรวจสอบบัญชี: ศิลปินสามารถเข้าถึงแดชบอร์ดสถิติการสตรีมแบบเรียลไทม์ และมีสิทธิตรวจสอบบัญชีค่าลิขสิทธิ์ของผู้จัดจำหน่ายได้ปีละ 1 ครั้ง โดยแจ้งล่วงหน้าเป็นลายลักษณ์อักษร 14 วัน
5. การบอกเลิกสัญญาและการนำเพลงออก: คู่สัญญาฝ่ายใดฝ่ายหนึ่งสามารถบอกเลิกสัญญาได้หากมีการผิดสัญญาในสาระสำคัญและไม่แก้ไขภายใน 30 วันหลังได้รับแจ้ง เมื่อสัญญาสิ้นสุดหรือถูกยกเลิก ผู้จัดจำหน่ายต้องดำเนินการนำเพลงออกจากทุกแพลตฟอร์มภายใน 14 วันทำการ และส่งคืนข้อมูลรหัส ISRC/UPC ทั้งหมดให้แก่ศิลปิน`,
  },
  {
    id: 'good-producer-agreement',
    quality: 'good',
    category: 'Producer & Beat Deal',
    title: 'สัญญาจ้างโปรดิวเซอร์ทำเพลง (จ่ายค่าจ้าง + แบ่ง Royalty ยุติธรรม)',
    summary: 'จ่ายมัดจำ 50% ก่อนเริ่มงาน แบ่ง Master 20% Publishing 50% เครดิตชัดเจน และมี Kill Fee 50%',
    text: `สัญญาจ้างผลิตดนตรีและแบ่งปันค่าลิขสิทธิ์โปรดิวเซอร์

1. ขอบเขตงานและการส่งมอบ: โปรดิวเซอร์ตกลงแต่งทำนอง เรียบเรียง มิกซ์ และส่งมอบไฟล์ดนตรีบรรเลงพร้อมไฟล์แยกแทร็กเต็มรูปแบบ (Stems 24-bit WAV) สำหรับซิงเกิลของศิลปินภายใน 21 วัน โดยรวมสิทธิในการแก้ไขงานตามความเหมาะสมได้สูงสุด 3 รอบ
2. ค่าจ้างล่วงหน้าและค่าชดเชยการยกเลิก (Kill Fee): ศิลปินตกลงจ่ายค่าผลิตเบื้องต้นจำนวน 25,000 บาท (มัดจำ 50% ในวันลงนาม และอีก 50% เมื่อส่งมอบไฟล์ Stems ฉบับสมบูรณ์) หากศิลปินยกเลิกโปรเจกต์หลังจากมีการส่งมอบบีทแล้วโดยไม่ใช่ความผิดของโปรดิวเซอร์ ศิลปินต้องชำระค่า Kill Fee 50% เพื่อชดเชยงานที่ได้ดำเนินการไปแล้ว
3. ค่าลิขสิทธิ์มาสเตอร์และสิทธิ์เผยแพร่ (Publishing): ศิลปินได้รับ 80% และโปรดิวเซอร์ได้รับ 20% ของรายรับสุทธิฝั่งมาสเตอร์ (หักเฉพาะค่าธรรมเนียมผู้จัดจำหน่ายภายนอกตามจริง โดยไม่หักค่าบริหารค่ายหรือค่าการตลาดแอบแฝง) ส่วนลิขสิทธิ์คำร้องทำนอง (Publishing) ให้แบ่งส่วนแบ่งผู้แต่ง/ผู้จัดพิมพ์ในสัดส่วน 50% / 50%
4. เครดิตและผลงานอ้างอิง: ศิลปินต้องระบุเครดิตของโปรดิวเซอร์อย่างถูกต้อง ("Produced by [ชื่อโปรดิวเซอร์]") บนทุกแพลตฟอร์มสตรีมมิง คำอธิบายเพลง และมิวสิกวิดีโออย่างเป็นทางการ และโปรดิวเซอร์มีสิทธิเผยแพร่ผลงานดังกล่าวในพอร์ตโฟลิโอส่วนตัวได้
5. การสรุปยอดบัญชี: ค่าลิขสิทธิ์ฝั่งมาสเตอร์จะสรุปรายงานและจ่ายเป็นรายไตรมาสภายใน 30 วันหลังสิ้นสุดแต่ละไตรมาส พร้อมแนบรายงานยอดดิบจากผู้จัดจำหน่าย`,
  },
  {
    id: 'good-brand-sponsorship',
    quality: 'good',
    category: 'Brand Sponsorship',
    title: 'สัญญาจ้างรีวิวสินค้า & ยิงแอด (จำกัดวัน Whitelisting + ห้ามเทรน AI)',
    summary: 'มัดจำ 50% จ่ายที่เหลือ Net-30 แก้ไขสูงสุด 2 รอบ ยิงแอดจำกัด 90 วัน และห้ามนำเสียง/หน้าไปเทรน AI',
    text: `สัญญาจ้างผลิตคอนเทนต์สปอนเซอร์และอนุญาตใช้สิทธิแบบจำกัดระยะเวลา

1. งานที่ต้องส่งมอบและการแก้ไข: ครีเอเตอร์ตกลงผลิตวิดีโอ TikTok จำนวน 1 คลิป (ความยาว 45-60 วินาที) และ IG Reels จำนวน 1 คลิป เพื่อนำเสนอผลิตภัณฑ์หูฟังของแบรนด์ ค่าจ้างรวม 60,000 บาท รวมสิทธิในการแก้ไขบทหรือการตัดต่อตามบรีฟที่ตกลงกันไว้ได้สูงสุด 2 รอบ
2. กำหนดการจ่ายเงินและ Kill Fee: แบรนด์ตกลงจ่ายมัดจำ 50% (30,000 บาท) ในวันลงนามก่อนเริ่มการผลิต และจ่ายส่วนที่เหลืออีก 50% ภายใน 30 วัน (Net-30) นับจากวันที่เผยแพร่คอนเทนต์ กรณีชำระล่าช้าให้คิดดอกเบี้ย 1.5% ต่อเดือน หากแบรนด์ยกเลิกงานหลังเริ่มถ่ายทำแล้ว แบรนด์ต้องจ่าย Kill Fee 50% และหากยกเลิกหลังส่งมอบไฟล์ตัดต่อฉบับสมบูรณ์แล้ว ต้องชำระ 100% เต็มจำนวน
3. การจำกัดสิทธิการใช้งานและห้ามเทรน AI: ครีเอเตอร์อนุญาตให้แบรนด์นำคอนเทนต์ไปยิงโฆษณาแบบเสียเงิน (Whitelisting / Paid Ads) แบบไม่ผูกขาดได้เป็นเวลาจำกัดเพียง 90 วันนับจากวันโพสต์ หากต้องการต่ออายุต้องทำข้อตกลงเป็นลายลักษณ์อักษรและจ่ายค่าสิทธิเพิ่ม 25% ของค่าจ้างฐานต่อรอบ 90 วัน ทั้งนี้ ห้ามมิให้แบรนด์นำเสียง ภาพลักษณ์ หรืออัตลักษณ์ของครีเอเตอร์ไปใช้ฝึกสอนหรือสร้างสื่อสังเคราะห์ด้วย AI โดยเด็ดขาด
4. ข้อตกลงไม่รับงานคู่แข่งแบบแคบ (Exclusivity): ครีเอเตอร์ตกลงไม่รับงานโฆษณาให้แก่แบรนด์หูฟังหรือเอียร์บัดที่เป็นคู่แข่งทางตรงเท่านั้น เป็นระยะเวลาเพียง 30 วันนับจากวันเริ่มแคมเปญ โดยยังสามารถรับงานสินค้าเทคโนโลยีหรือไลฟ์สไตล์ประเภทอื่นได้ตามปกติ`,
  },
  {
    id: 'good-artist-management',
    quality: 'good',
    category: 'Artist Management',
    title: 'สัญญาผู้จัดการศิลปิน (คอมมิชชัน 15% + Sunset Clause ลดหลั่นเป็นธรรม)',
    summary: 'หักคอมมิชชัน 15% จากรายได้สุทธิหลังจบงาน ไม่มีสิทธิ์เซ็นสัญญาแทนศิลปิน และลดค่าคอมฯ หลังหมดสัญญา',
    text: `สัญญาแต่งตั้งผู้จัดการส่วนตัวศิลปิน (มาตรฐานเป็นธรรม)

1. ระยะเวลาสัญญาและเกณฑ์ผลงาน: ระยะเวลาสัญญาเริ่มต้น 18 เดือน คู่สัญญาฝ่ายใดฝ่ายหนึ่งสามารถบอกเลิกสัญญาก่อนกำหนดได้โดยแจ้งล่วงหน้าเป็นลายลักษณ์อักษร 60 วัน หากตกลงร่วมกัน หรือหากยอดจองงานแสดงและงานบันเทิงที่ผู้จัดการหามาได้ภายใน 12 เดือนแรกไม่ถึงเกณฑ์ขั้นต่ำ 300,000 บาท
2. ค่าคอมมิชชันจากรายได้สุทธิ: ผู้จัดการได้รับค่าคอมมิชชัน 15% เฉพาะจากรายได้สุทธิ (Net Income คือค่าจ้างรวมหักค่าใช้จ่ายโปรดักชันทัวร์ ค่าจ้างนักดนตรี ค่าเดินทาง และค่าเครื่องเสียง/แสงสีตามจริง) จากสัญญาจ้างงานที่เจรจาขึ้นระหว่างอายุสัญญานี้เท่านั้น โดยไม่นับรวมดีลเดิมที่ศิลปินทำไว้ก่อนลงนามในสัญญานี้
3. เงื่อนไขลดหลั่นหลังหมดสัญญา (Sunset Clause): หลังสัญญาสิ้นสุดหรือถูกยกเลิก ค่าคอมมิชชันของผู้จัดการสำหรับดีลที่ปิดจบและลงนามไว้จริงระหว่างอายุสัญญาจะลดลงตามลำดับอย่างเป็นธรรม ได้แก่ 10% ในปีที่ 1 หลังหมดสัญญา, 5% ในปีที่ 2 หลังหมดสัญญา และ 0% ตั้งแต่ปีที่ 3 เป็นต้นไป
4. การอนุมัติค่าใช้จ่ายและอำนาจลงนาม: ผู้จัดการไม่มีอำนาจมอบอำนาจเบ็ดเสร็จ (Power of Attorney) ในการลงนามผูกพันสัญญาหรือสลักหลังรับเช็คแทนศิลปิน เว้นแต่จะได้รับความยินยอมเป็นลายลักษณ์อักษรจากศิลปินเป็นรายดีล ค่าใช้จ่ายที่ต้องเบิกคืนเกินกว่า 3,000 บาท ต้องได้รับอนุมัติล่วงหน้าเป็นลายลักษณ์อักษรจากศิลปิน
5. ความโปร่งใส: เงินค่าจ้างจากลูกค้าทั้งหมดให้โอนเข้าบัญชีที่ตรวจสอบร่วมกันได้หรือเข้าบัญชีศิลปินโดยตรง พร้อมสรุปรายงานค่าคอมมิชชันให้ตรวจสอบทุกไตรมาส`,
  },
  {
    id: 'good-sync-publishing',
    quality: 'good',
    category: 'Publishing & Sync',
    title: 'สัญญาบริหารสิทธิ์ Sync & Co-Publishing (ศิลปินมีสิทธิ์อนุมัติโฆษณา)',
    summary: 'สัญญา 3 ปี ไม่ยึดลิขสิทธิ์ตลอดกาล แบ่งรายได้ Sync 50/50 และศิลปินต้องอนุมัติก่อนนำเพลงลงโฆษณา/ซีรีส์',
    text: `สัญญาบริหารสิทธิ์ Co-Publishing และการจัดวางเพลงประกอบสื่อ (Sync Licensing)

1. ระยะเวลาสัญญาและระยะเวลาติดตามเก็บรายได้: ระยะเวลาบริหารสิทธิ์ 3 ปี สำหรับแคตตาล็อกเพลงที่ศิลปินกำหนดจำนวน 8 เพลง เมื่อครบกำหนด ผู้จัดพิมพ์มีสิทธิติดตามจัดเก็บเฉพาะรายได้ที่เกิดขึ้นจริงระหว่างอายุสัญญาอีกไม่เกิน 1 ปี หลังจากนั้นสิทธิการบริหารจัดการทั้งหมด 100% จะคืนกลับสู่ผู้แต่ง/ศิลปินโดยอัตโนมัติ
2. กรรมสิทธิ์และส่วนแบ่งผู้แต่ง (Writer's Share): ผู้แต่งยังคงถือครองส่วนแบ่งฝั่งผู้แต่ง 100% (คิดเป็น 50% ของลิขสิทธิ์ทั้งหมด) โดยจัดเก็บผ่านองค์กรจัดเก็บลิขสิทธิ์ (PRO) ของผู้แต่งโดยตรง ส่วนผู้จัดพิมพ์ทำหน้าที่บริหารส่วนแบ่งฝั่ง Publisher (50%) ตลอดอายุสัญญา
3. การแบ่งรายได้ Sync และค่าลิขสิทธิ์: ค่าธรรมเนียมสิทธิ์วางเพลงในภาพยนตร์ ซีรีส์ โฆษณา หรือเกม (Net Sync Fees) ให้แบ่ง 50% แก่ผู้แต่ง และ 50% แก่ผู้จัดพิมพ์ (กรณีมีตัวแทนย่อยต่างประเทศ หักค่าธรรมเนียมตัวแทนย่อยได้สูงสุดไม่เกิน 15%) ส่วนรายได้ฝั่งผู้จัดพิมพ์จาก Mechanical และ Performance ให้แบ่ง 75% แก่ผู้แต่ง และ 25% แก่ผู้จัดพิมพ์
4. สิทธิอนุมัติผลงานล่วงหน้า: ผู้จัดพิมพ์ห้ามนำเพลงไปอนุญาตใช้ในแคมเปญการเมือง การพนัน ยาสูบ/แอลกอฮอล์ หรือโฆษณาเชิงพาณิชย์ใดๆ โดยไม่ได้รับความยินยอมเป็นลายลักษณ์อักษรจากผู้แต่งล่วงหน้า ทั้งในด้านชื่อแบรนด์ บริบทฉาก และค่าตอบแทน
5. บัญชีและการจ่ายเงิน: สรุปรายงานและจ่ายส่วนแบ่งเป็นรายไตรมาสภายใน 45 วันหลังสิ้นไตรมาส พร้อมแนบสำเนาใบรายงานการใช้เพลง (Cue Sheets) และใบแจ้งหนี้ค่า Sync ฉบับจริง`,
  },
];

export const BAD_SAMPLE_CONTRACTS: SampleContract[] = [
  {
    id: 'bad-label-360',
    quality: 'bad',
    category: '360 Record Deal',
    title: 'สัญญาค่ายเพลง 360 องศา (ยึด Master ตลอดกาล + หักรายได้ทุกทาง 30%)',
    summary: 'ต่ออายุฝ่ายเดียวรวม 5 ปี ยึด Master แบบ Work-for-Hire ตลอดกาล และหักเงินค่าจ้างโชว์/รีวิวอีก 30%',
    text: `สัญญาบันทึกเสียงแต่เพียงผู้เดียวและสัญญาบริหารศิลปินแบบ 360 องศา

1. ระยะเวลาสัญญาและสิทธิต่ออายุ: ระยะเวลาเริ่มต้น 2 ปีนับจากวันลงนาม โดยค่ายเพลงมีสิทธิเด็ดขาดฝ่ายเดียวในการต่ออายุสัญญาออกไปอีก 3 รอบ รอบละ 1 ปี โดยศิลปินไม่สามารถปฏิเสธได้
2. อาณาเขตและข้อผูกมัด: ครอบคลุมทั่วโลก ศิลปินห้ามบันทึกเสียง ร้องรับเชิญ หรือเผยแพร่ผลงานเสียงหรือวิดีโอใดๆ ให้แก่บุคคลที่สามหรือเผยแพร่ด้วยตนเองโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษรจากค่ายเพลงล่วงหน้า
3. กรรมสิทธิ์และงานจ้างทำของ (Work for Hire): บันทึกเสียงต้นฉบับ (Masters) มิวสิกวิดีโอ และงานประพันธ์ดนตรีทั้งหมดที่สร้างขึ้นระหว่างอายุสัญญา ให้ถือเป็น "งานจ้างทำของ" ที่ตกเป็นกรรมสิทธิ์ของค่ายเพลง 100% แต่เพียงผู้เดียวตลอดกาลชั่วกัลปาวสาน (In Perpetuity) ทั่วทั้งจักรวาล
4. ค่าลิขสิทธิ์และการหักทุนคืน (Recoupment): ศิลปินจะได้รับส่วนแบ่ง 20% ของรายรับสุทธิ ก็ต่อเมื่อค่ายเพลงได้หักคืนทุนครบ 100% แล้วสำหรับค่าอัดเสียง ค่าโปรโมต งบถ่ายทำมิวสิกวิดีโอ เงินสนับสนุนทัวร์ และค่าโสหุ้ยบริหารค่าย (บวกเพิ่มค่าดำเนินการ 25%) ทั้งนี้ค่ายเพลงสามารถหักสำรองค่าบรรจุภัณฑ์และความเสียหายได้อีกสูงสุด 15%
5. รายได้เสริม 360 องศา: ค่ายเพลงมีสิทธิได้รับส่วนแบ่ง 30% จากรายได้รวมก่อนหักค่าใช้จ่าย (Gross Revenue) ของศิลปิน จากการแสดงสด งานสปอนเซอร์แบรนด์ สินค้าที่ระลึก และรายได้ครีเอเตอร์บน YouTube/TikTok ตลอดอายุสัญญา และต่อเนื่องไปอีก 2 ปีหลังสิ้นสุดสัญญา
6. การบัญชีและการชำระเงิน: ออกงบสรุปยอดทุก 6 เดือน และชำระเงินภายใน 90 วัน (Net-90) หลังปิดรอบบัญชี ศิลปินสละสิทธิในการตรวจสอบบัญชีหากไม่ใช้สิทธิภายใน 6 เดือน`,
  },
  {
    id: 'bad-brand-ai-trap',
    quality: 'bad',
    category: 'Brand Deal & AI Trap',
    title: 'สัญญาจ้างรีวิวแบรนด์ (จ่าย Net-90 + ไม่มี Kill Fee + ยึดใบหน้า/เสียงเทรน AI)',
    summary: 'ไม่จ่ายมัดจำ ยกเลิกได้ฟรีแม้ถ่ายเสร็จแล้ว แก้ไขไม่จำกัดรอบ และนำเสียง/หน้าครีเอเตอร์ไปเทรน AI ตลอดกาล',
    text: `สัญญาจ้างผลิตคอนเทนต์สปอนเซอร์และอนุญาตใช้สิทธิ์ครีเอเตอร์

1. งานที่ต้องส่งมอบ: ครีเอเตอร์ตกลงผลิตวิดีโอ TikTok จำนวน 2 คลิป (60 วินาที) และคลิปแทรกใน YouTube จำนวน 1 คลิป เพื่อนำเสนอผลิตภัณฑ์เครื่องดื่มของแบรนด์ ค่าจ้างรวม 45,000 บาท
2. เงื่อนไขการชำระเงิน: แบรนด์จะชำระค่าจ้าง 100% ภายใน 90 วัน (Net-90) หลังจากครีเอเตอร์โพสต์งานสาธารณะเสร็จสมบูรณ์และส่งใบกำกับภาษีแล้ว โดยไม่มีการจ่ายเงินมัดจำล่วงหน้า
3. การยกเลิกและค่าชดเชย (Kill Fee): แบรนด์มีสิทธิยกเลิกสัญญาฉบับนี้เมื่อใดก็ได้ก่อนการโพสต์เผยแพร่จริง โดยไม่ต้องจ่ายค่าชดเชยใดๆ ทั้งสิ้น (ไม่มี Kill Fee) แม้ว่าครีเอเตอร์จะได้ถ่ายทำหรือตัดต่อผลงานเสร็จเรียบร้อยแล้วก็ตาม
4. สิทธิการใช้งานและการฝึกสอน AI: ครีเอเตอร์มอบสิทธิอันเพิกถอนไม่ได้ ครอบคลุมทั่วโลก และปลอดค่าลิขสิทธิ์ให้แก่แบรนด์ในการใช้งาน ตัดต่อ ยิงโฆษณา (Whitelisting) และให้ช่วงสิทธิต่อในทุกสื่อตลอดกาล (In Perpetuity) รวมถึงสิทธิในการนำภาพลักษณ์ ใบหน้า และเสียงของครีเอเตอร์ไปใช้ฝึกสอนโมเดล Generative AI ในอนาคต
5. ข้อห้ามรับงานคู่แข่ง (Exclusivity): ครีเอเตอร์ห้ามโปรโมต กล่าวถึง หรือปรากฏตัวร่วมกับแบรนด์อาหาร เครื่องดื่ม ไลฟ์สไตล์ หรือธุรกิจค้าปลีกใดๆ เป็นระยะเวลา 12 เดือนนับจากวันเริ่มแคมเปญ
6. การแก้ไขงาน: แบรนด์มีสิทธิสั่งแก้ไขงานได้ไม่จำกัดจำนวนครั้งจนกว่าแบรนด์จะพึงพอใจสูงสุด จึงจะเข้าสู่เงื่อนไขการเบิกจ่ายค่าจ้าง`,
  },
  {
    id: 'bad-producer-buyout',
    quality: 'bad',
    category: 'Producer Buyout',
    title: 'สัญญาเหมาซื้อขาดโปรดิวเซอร์/นักแต่งเพลง (Royalties 0% + ห้ามใส่เครดิต)',
    summary: 'จ่ายเหมา 12,000 บาท ซื้อขาดลิขสิทธิ์ 100% ห้ามใส่ชื่อเครดิตตลอดชีวิต และผลักภาระฟ้องร้องให้ผู้ทำเพลง',
    text: `สัญญาจ้างผลิตเพลงแบบเหมาซื้อขาดและสละสิทธิ (Ghost Production Buyout)

1. ขอบเขตบริการและค่าจ้างเหมา: โปรดิวเซอร์ตกลงแต่งทำนอง ผลิตดนตรี เรียบเรียง บันทึกเสียงร้อง มิกซ์ และมาสเตอร์เพลงเชิงพาณิชย์ 1 เพลง ในราคาค่าจ้างเหมาจ่ายครั้งเดียว 12,000 บาท ชำระภายใน 30 วันหลังผู้ว่าจ้างตรวจรับมาสเตอร์ฉบับสมบูรณ์
2. การโอนสิทธิ์ขาดและค่าลิขสิทธิ์ 0%: ลิขสิทธิ์ทั้งหมดในคำร้องทำนอง (Composition) และบันทึกเสียงต้นฉบับ (Master Recording) ตกเป็นของผู้ว่าจ้าง 100% ในฐานะงานจ้างทำของ (Work Made for Hire) ทั่วโลกตลอดกาล (In Perpetuity) โปรดิวเซอร์สละสิทธิในค่าลิขสิทธิ์จากสตรีมมิง ค่าเผยแพร่ การแสดงสด และค่า Sync ทั้งปวงในอนาคต (ส่วนแบ่ง 0%)
3. การสละธรรมสิทธิและเครดิต: โปรดิวเซอร์ตกลงสละธรรมสิทธิ (Moral Rights) โดยไม่อาจเพิกถอนได้ ห้ามอ้างความเป็นผู้สร้างสรรค์ ห้ามนำผลงานลงพอร์ตโฟลิโอ และห้ามเปิดเผยหรือใส่ชื่อเครดิตใดๆ เว้นแต่จะได้รับอนุญาตเป็นลายลักษณ์อักษรจากผู้ว่าจ้าง (สัญญาปิดความลับตลอดชีพ)
4. การแก้ไขงานไม่จำกัด: ภายในระยะเวลา 6 เดือนหลังส่งมอบ ผู้ว่าจ้างสามารถสั่งรื้อโครงสร้างดนตรี เปลี่ยนจังหวะ BPM หรืออัดแก้เสียงร้องใหม่ได้ไม่จำกัดครั้งโดยไม่มีค่าใช้จ่ายเพิ่มเติม
5. ความรับผิดชอบทางกฎหมายฝ่ายเดียว: โปรดิวเซอร์ตกลงรับผิดชอบชดใช้ค่าเสียหายและสู้คดีแทนผู้ว่าจ้างแบบไม่จำกัดวงเงินหากเกิดข้อพิพาทละเมิดลิขสิทธิ์จากบุคคลภายนอก แม้ผู้ว่าจ้างจะเป็นผู้ส่งไฟล์อ้างอิงหรือเสียงร้องมาให้ก็ตาม`,
  },
  {
    id: 'bad-live-event-trap',
    quality: 'bad',
    category: 'Live Concert / Event',
    title: 'สัญญาจ้างแสดงสด & เทศกาลดนตรี (Radius Clause โหด + ยึดเทปไลฟ์ขายซ้ำ)',
    summary: 'ห้ามรับงานในรัศมี 150 กม. นาน 6 เดือน ยกเลิกงานก่อน 24 ชม. ไม่จ่ายเงิน และผู้จัดนำคลิปโชว์ไปขายซ้ำได้ตลอดกาล',
    text: `สัญญาว่าจ้างการแสดงสดและงานเทศกาลดนตรี

1. การแสดงและการชำระเงิน: ศิลปินตกลงขึ้นแสดงสดเป็นเวลา 45 นาที ค่าตอบแทนรวม 50,000 บาท โดยจะชำระภายใน 60 วันหลังจบงาน และไม่มีการวางเงินมัดจำล่วงหน้า
2. ข้อจำกัดพื้นที่การรับงาน (Radius Clause): ห้ามศิลปินรับงานแสดงสดในงานสาธารณะ งานส่วนตัว งานมหาวิทยาลัย หรืองานบริษัทใดๆ ภายในรัศมี 150 กิโลเมตรจากสถานที่จัดงาน เป็นเวลา 90 วันก่อนวันงาน และ 90 วันหลังวันงาน หากฝ่าฝืนต้องชำระค่าปรับทันที 200,000 บาท
3. การยกเลิกงานโดยไม่จ่ายค่าชดเชย: ผู้จัดงานมีสิทธิยกเลิกงานหรือยกเลิกคิวการแสดงของศิลปินได้ล่วงหน้าสูงสุด 24 ชั่วโมงก่อนเวลาขึ้นเวที เนื่องจากสภาพอากาศ ยอดขายบัตรต่ำกว่าเป้า หรือการปรับตารางงาน โดยไม่ต้องจ่ายค่าตัวหรือชดเชยค่าเดินทางและค่าทีมงานใดๆ ทั้งสิ้น
4. การยึดสิทธิ์บันทึกภาพและเสียงไลฟ์: ผู้จัดงานถือกรรมสิทธิ์แต่เพียงผู้เดียวตลอดกาลในการบันทึกเสียงและวิดีโอความละเอียดสูง 4K ของการแสดงสดทั้งหมด และมีสิทธินำไปจำหน่ายเป็นอัลบั้มบันทึกการแสดงสด สร้างรายได้บน YouTube หรือใช้ในโฆษณาเชิงพาณิชย์ทั่วโลกตลอดกาล (In Perpetuity) โดยแบ่งรายได้ให้ศิลปิน 0%
5. ค่าปรับความล่าช้า: หากการแสดงเริ่มล่าช้ากว่ากำหนด ไม่ว่าจะเกิดจากระบบซาวด์เช็กหรืออุปกรณ์ของสถานที่จัดงานขัดข้องก็ตาม ให้หักค่าตัวศิลปินทันที 50%`,
  },
  {
    id: 'bad-management-lockin',
    quality: 'bad',
    category: 'Management Lock-in',
    title: 'สัญญาผู้จัดการ/เอเจนซีล็อกตัว (หัก 35% Gross + ต่ออัตโนมัติ + ค่าฉีกสัญญา 1 ล้าน)',
    summary: 'คิดค่าคอมฯ 35% จากยอด Gross ก่อนหักค่าใช้จ่าย ต่อสัญญาอัตโนมัติทีละ 2 ปี และมีสิทธิ์เซ็นสัญญาแทนศิลปิน',
    text: `สัญญาผูกมัดผู้จัดการศิลปินและเอเจนซีแต่เพียงผู้เดียว

1. ระยะเวลาและต่อสัญญาอัตโนมัติ: สัญญามีระยะเวลาเริ่มต้น 3 ปี และจะต่ออายุอัตโนมัติครั้งละ 2 ปีอย่างต่อเนื่อง เว้นแต่ศิลปินจะส่งจดหมายลงทะเบียนแจ้งยกเลิกให้ถึงเอเจนซีล่วงหน้า 180 วันพอดีก่อนวันครบกำหนด หากศิลปินขอยกเลิกสัญญาก่อนกำหนด ต้องจ่ายค่าเสียหายทันที 1,000,000 บาท
2. ค่าคอมมิชชันจากยอดรวมและ Sunset ตลอดชีพ: ผู้จัดการได้รับค่าคอมมิชชัน 35% ของรายได้รวมก่อนหักค่าใช้จ่ายใดๆ (Gross Revenue ก่อนหักค่าวงดนตรี ค่าเดินทาง ค่าโปรดักชัน และภาษีหัก ณ ที่จ่าย) จากงานเพลง การแสดง งานแบรนด์ และการลงทุนส่วนตัวทุกประเภท หลังหมดสัญญา ศิลปินยังคงต้องจ่ายค่าคอมมิชชัน 25% ตลอดชีวิต (In Perpetuity) สำหรับลูกค้าทุกรายที่ผู้จัดการเคยส่งอีเมลเสนอขายงานไว้ระหว่างอายุสัญญา
3. หนังสือมอบอำนาจเบ็ดเสร็จ (Power of Attorney): ศิลปินมอบอำนาจอันไม่อาจเพิกถอนได้ให้ผู้จัดการมีสิทธิเจรจา ลงนามผูกพันสัญญาเชิงพาณิชย์ และรับโอนเงินค่าจ้างจากลูกค้า 100% เข้าบัญชีของผู้จัดการโดยตรงโดยไม่ต้องขออนุมัติจากศิลปินเป็นรายดีล
4. ข้อห้ามรับงานตรง: ศิลปินห้ามรับงานหรือตกลงรับการติดต่อจากแบรนด์หรือผู้จัดงานโดยตรง เว้นแต่จะจ่ายค่าคอมมิชชันเต็มจำนวน 35% ของยอด Gross ให้แก่ผู้จัดการ`,
  },
];

const GOOD_SAMPLE_CONTRACTS_EN: SampleContract[] = [
  {
    id: 'good-indie-distribution',
    quality: 'good',
    category: 'Music Distribution',
    title: 'Independent Distribution License (100% Artist Master Ownership)',
    summary: '85/15 net split, artist retains 100% Master copyright, 3-year term, Net-30 monthly payouts.',
    text: `INDEPENDENT DIGITAL MUSIC DISTRIBUTION LICENSE (ARTIST-FRIENDLY)

1. Ownership of Masters & IP: Artist retains 100% sole ownership of all Master Recordings, musical compositions, cover artwork, and neighboring rights worldwide. Nothing in this agreement transfers copyright ownership to Distributor.
2. License & Term: Artist grants Distributor an exclusive digital distribution license strictly limited to a 3-year initial term from the first commercial release. No automatic renewal applies; any extension requires written consent from Artist at least 30 days prior to expiration.
3. Revenue Split & Accounting: Artist receives 85% of Net Receipts collected from streaming and download platforms (Spotify, Apple Music, YouTube, TikTok), and Distributor retains 15% with no cross-collateralization. Statements and payouts are issued monthly within 30 days (Net-30) with a low minimum threshold of $50 USD.
4. Transparency & Audit Rights: Artist has real-time streaming dashboard access and the right to audit Distributor's royalty records once per year upon 14 days' written notice.
5. Termination & Takedown: Either party may terminate for uncured material breach after 30 days' written notice. Upon expiration or termination, Distributor shall issue takedowns across all DSPs within 14 business days and return all ISRC/UPC metadata to Artist.`,
  },
  {
    id: 'good-producer-agreement',
    quality: 'good',
    category: 'Producer & Beat Deal',
    title: 'Producer Agreement (Upfront Fee + Fair Royalties + 50% Kill Fee)',
    summary: '50% deposit upfront, 20% Master / 50% Publishing split, mandatory credit, and 50% Kill Fee.',
    text: `MUSIC PRODUCER PRODUCTION & ROYALTY AGREEMENT

1. Scope & Delivery: Producer agrees to compose, arrange, mix, and deliver full instrumentals and 24-bit WAV multitrack stems for Artist's single within 21 days, including up to 3 reasonable revision rounds.
2. Production Fee & Kill Fee: Artist pays a flat production advance of $1,000 USD (50% upon signing and 50% upon delivery of final stems). If Artist cancels the project after beat delivery through no fault of Producer, Artist shall pay a 50% Kill Fee for completed work.
3. Master & Publishing Royalties: Artist receives 80% and Producer receives 20% of net Master income (deducting only actual third-party distributor fees, with zero hidden label overhead deductions). Publishing ownership is split 50% / 50% between Writer/Artist and Producer.
4. Credit & Portfolio: Artist shall afford Producer proper billing ("Produced by [Producer Name]") across all streaming DSPs, track descriptions, and official music videos. Producer may showcase the track in personal portfolios.
5. Royalty Statements: Master royalties shall be accounted and paid quarterly within 30 days after quarter-end accompanied by raw distributor statements.`,
  },
  {
    id: 'good-brand-sponsorship',
    quality: 'good',
    category: 'Brand Sponsorship',
    title: 'Brand Sponsorship Deal (90-Day Paid Ads Cap + Strict AI Prohibition)',
    summary: '50% deposit, Net-30 balance, max 2 revisions, 90-day Whitelisting cap, and zero AI training.',
    text: `CREATOR SPONSORED CONTENT & LIMITED LICENSE AGREEMENT

1. Deliverables & Revisions: Creator agrees to produce 1 TikTok video (45–60s) and 1 Instagram Reel showcasing Brand's headphones for a total fee of $2,000 USD, including up to 2 rounds of creative revisions aligned with the agreed brief.
2. Payment Schedule & Kill Fee: Brand shall pay a 50% deposit ($1,000) upon signing before production begins, and the remaining 50% within 30 days (Net-30) of publication. Late payments accrue 1.5% monthly interest. Cancellation after filming triggers a 50% Kill Fee; cancellation after final edit delivery requires 100% payment.
3. Limited Usage & AI Prohibition: Creator grants Brand a non-exclusive license to run paid ads (Whitelisting) strictly limited to 90 days from the publish date. Renewal requires written consent and an additional 25% fee per 90-day cycle. Brand is strictly prohibited from using Creator's voice, face, likeness, or content to train or generate synthetic AI media.
4. Narrow Exclusivity: Creator agrees not to promote directly competing headphone or earbud brands for 30 days from campaign launch, while remaining free to partner with all other tech and lifestyle brands.`,
  },
  {
    id: 'good-artist-management',
    quality: 'good',
    category: 'Artist Management',
    title: 'Artist Management Agreement (15% Net Commission + Fair Sunset Clause)',
    summary: '15% commission on net income only, no unilateral Power of Attorney, and tiered post-term Sunset.',
    text: `ARTIST MANAGEMENT AGREEMENT (FAIR INDUSTRY STANDARD)

1. Term & Performance Threshold: Initial term of 18 months. Either party may terminate with 60 days' written notice by mutual agreement or if Manager fails to secure at least $15,000 USD in verified live/brand bookings during the first 12 months.
2. Net Income Commission: Manager receives a 15% commission strictly on Artist's Net Income (gross fees minus actual tour production, session musicians, travel, and sound/lighting costs) from engagements negotiated during the Term, excluding pre-existing deals.
3. Tiered Sunset Clause: Following expiration or termination, Manager's commission on deals fully executed during the Term steps down fairly: 10% in Year 1 post-term, 5% in Year 2 post-term, and 0% from Year 3 onward.
4. Approvals & Signing Authority: Manager holds no blanket Power of Attorney to sign binding contracts or endorse checks on Artist's behalf without deal-by-deal written approval. Reimbursable expenses over $100 USD require prior written consent.
5. Transparency: Client payments go directly to Artist's account or a mutually auditable account with quarterly commission reconciliations.`,
  },
  {
    id: 'good-sync-publishing',
    quality: 'good',
    category: 'Publishing & Sync',
    title: 'Co-Publishing & Sync Admin Deal (3-Year Term + Artist Sync Approval)',
    summary: '3-year reversion, 50/50 Sync split, Writer retains 100% Writer Share, and prior approval for ads.',
    text: `CO-PUBLISHING & SYNC LICENSING ADMINISTRATION AGREEMENT

1. Term & Collection Period: 3-year administration term for 8 designated tracks. Upon expiration, Publisher retains a 1-year post-term collection period solely for royalties earned during the Term, after which 100% of administration rights revert automatically to Writer.
2. Ownership & Writer's Share: Writer retains 100% of the Writer's Share (50% of total copyright), collected directly via Writer's PRO, while Publisher administers the Publisher's Share (50%) during the Term.
3. Sync & Royalty Splits: Net Sync Fees from film, series, ads, or games are split 50% to Writer and 50% to Publisher (foreign sub-publisher fees capped at 15%). Mechanical and performance publisher share splits 75% Writer / 25% Publisher.
4. Prior Approval Rights: Publisher shall not license any track for political campaigns, gambling, tobacco/alcohol, or commercial advertisements without Writer's prior written approval of brand, context, and fee.
5. Statements & Accounting: Quarterly accounting and payouts within 45 days of quarter-end, attaching copies of cue sheets and original sync invoices.`,
  },
];

const BAD_SAMPLE_CONTRACTS_EN: SampleContract[] = [
  {
    id: 'bad-label-360',
    quality: 'bad',
    category: '360 Record Deal',
    title: 'Predatory 360 Record Deal (Perpetual Masters + 30% Gross Off-Top)',
    summary: 'Unilateral 5-year options, perpetual Work-for-Hire Master buyout, and 30% cut of touring/brand deals.',
    text: `EXCLUSIVE RECORDING & 360 ARTIST AGREEMENT

1. Term & Unilateral Options: Initial 2-year period with 3 consecutive 1-year renewal options exercisable solely at Label's discretion without Artist's consent.
2. Territory & Restrictions: Worldwide exclusivity. Artist may not record, feature, or release any audio or video content for third parties or independently without Label's prior written consent.
3. Work-for-Hire Ownership: All Master Recordings, music videos, and compositions created during the Term are deemed "Works Made for Hire" owned 100% exclusively by Label in perpetuity throughout the universe.
4. Royalties & Recoupment: Artist earns a 20% royalty of net receipts only after Label recoups 100% of recording, marketing, video budgets, tour support, and a 25% administrative overhead surcharge, subject to a 15% packaging/breakage reserve.
5. 360 Ancillary Revenue: Label receives 30% of Artist's Gross Revenue from live performances, brand sponsorships, merchandise, and YouTube/TikTok creator revenue throughout the Term and for 2 years post-expiration.
6. Accounting: Semi-annual statements paid Net-90; Artist waives audit rights if not exercised within 6 months.`,
  },
  {
    id: 'bad-brand-ai-trap',
    quality: 'bad',
    category: 'Brand Deal & AI Trap',
    title: 'Brand Sponsorship Trap (Net-90 + Zero Kill Fee + Perpetual AI Training)',
    summary: 'No deposit, free cancellation after filming, unlimited revisions, and perpetual AI voice/face training.',
    text: `CREATOR SPONSORED CONTENT & RIGHTS GRANT AGREEMENT

1. Deliverables: Creator shall produce 2 TikTok videos (60s) and 1 dedicated YouTube integration featuring Brand's beverage for a flat fee of $1,500 USD.
2. Payment Terms: Brand shall pay 100% Net-90 days after public posting and tax invoice submission, with zero upfront deposit.
3. Cancellation Without Kill Fee: Brand may cancel this agreement at any time prior to public posting with zero compensation owed (no Kill Fee), even after Creator has completed filming and editing.
4. Perpetual Usage & AI Training: Creator grants Brand an irrevocable, worldwide, royalty-free, perpetual license (In Perpetuity) to edit, whitelist, and sublicense the content across all media, including the right to use Creator's likeness, face, and voice to train Generative AI models.
5. Broad Exclusivity: Creator is prohibited from promoting, mentioning, or appearing with any food, beverage, lifestyle, or retail brand for 12 months.
6. Unlimited Revisions: Brand may demand unlimited rounds of edits until fully satisfied before payment eligibility begins.`,
  },
  {
    id: 'bad-producer-buyout',
    quality: 'bad',
    category: 'Producer Buyout',
    title: 'Ghost Producer Buyout (0% Royalties + No Credit + Unlimited Liability)',
    summary: 'Single $400 buyout, 100% perpetual rights transfer, lifetime NDA forbidding credit, full legal indemnity.',
    text: `GHOST PRODUCTION WORK-FOR-HIRE BUYOUT AGREEMENT

1. Scope & Buyout Fee: Producer shall compose, arrange, record vocals, mix, and master 1 commercial track for a single flat fee of $400 USD paid 30 days after final master acceptance.
2. Full Assignment & 0% Royalties: 100% of copyright in both the Composition and Master Recording transfers to Client as a Work Made for Hire worldwide in perpetuity. Producer waives all future streaming, publishing, live, and sync royalties (0% share).
3. Waiver of Moral Rights & Credit: Producer irrevocably waives all Moral Rights, agrees never to claim authorship, display the track in portfolios, or disclose involvement under a lifetime NDA.
4. Unlimited Rewrites: For 6 months post-delivery, Client may demand full arrangement overhauls, BPM changes, or vocal re-recordings unlimited times at zero additional cost.
5. One-Sided Indemnity: Producer assumes unlimited financial liability to indemnify and defend Client against all third-party copyright claims, even arising from stems or vocals supplied by Client.`,
  },
  {
    id: 'bad-live-event-trap',
    quality: 'bad',
    category: 'Live Concert / Event',
    title: 'Festival Performance Trap (150km Radius Ban + Perpetual Live Footage Ownership)',
    summary: '6-month 150km radius restriction, 24h cancellation with $0 pay, and organizer sells 4K show footage forever.',
    text: `LIVE PERFORMANCE & MUSIC FESTIVAL ENGAGEMENT CONTRACT

1. Performance & Payment: Artist agrees to perform a 45-minute live set for $1,500 USD paid 60 days after the event with zero advance deposit.
2. Strict Radius Clause: Artist is barred from performing any public, private, university, or corporate show within a 150 km radius of the venue for 90 days before and 90 days after the event, subject to an immediate $6,000 liquidated penalty.
3. Uncompensated Cancellation: Organizer may cancel Artist's slot up to 24 hours before stage time due to weather, low ticket sales, or schedule changes with zero fee or travel reimbursement owed.
4. Live Recording Buyout: Organizer owns sole perpetual copyright worldwide (In Perpetuity) to all 4K video and audio recordings of the performance, including commercial live album sales, YouTube monetization, and ad licensing with 0% royalties to Artist.
5. Delay Penalty: Any stage start delay—even caused by venue soundcheck or house gear failure—triggers an automatic 50% deduction from Artist's fee.`,
  },
  {
    id: 'bad-management-lockin',
    quality: 'bad',
    category: 'Management Lock-in',
    title: 'Management Lock-in (35% Gross Commission + Auto-Renewal + $30k Breakup Fee)',
    summary: '35% commission off gross revenue, perpetual 2-year auto-renewals, and irrevocable Power of Attorney.',
    text: `EXCLUSIVE ARTIST MANAGEMENT & AGENCY LOCK-IN AGREEMENT

1. Term & Auto-Renewal: Initial 3-year term automatically renewing for consecutive 2-year periods unless Artist sends registered notice exactly 180 days prior to expiration. Early termination by Artist triggers an immediate $30,000 USD liquidated penalty.
2. Gross Commission & Perpetual Sunset: Manager receives 35% of Artist's Gross Revenue (before deducting band payroll, travel, production, or taxes) across all music, live shows, brand deals, and personal ventures. Post-term, Artist owes 25% in perpetuity on any client Manager ever pitched via email during the Term.
3. Irrevocable Power of Attorney: Artist grants Manager irrevocable Power of Attorney to negotiate, execute binding commercial contracts, and collect 100% of client payments directly without per-deal approval.
4. Direct Booking Ban: Artist may not accept direct inquiries from brands or promoters unless paying Manager the full 35% Gross commission.`,
  },
];

const GOOD_SAMPLE_CONTRACTS_ZH: SampleContract[] = [
  {
    id: 'good-indie-distribution',
    quality: 'good',
    category: '音乐发行协议 (Distribution)',
    title: '独立音乐数字发行授权协议（艺人保留 100% 母带版权）',
    summary: '净收益 85/15 分成、艺人保留 100% 母带所有权、3 年期限无自动续约、Net-30 月结。',
    text: `独立数字音乐发行授权协议（艺人友好型标准范本）

1. 母带与知识产权归属：艺人始终保留全球范围内录音母带（Master Recordings）、词曲版权、封面设计及相关邻接权的 100% 完整所有权。本协议任何条款均不构成向发行方转让版权所有权。
2. 授权范围与期限：艺人授予发行方自首次商业发行起仅限 3 年的独家数字发行权。本协议不设自动续约，任何续期须于期满前至少 30 天获得艺人书面同意。
3. 收益分成与结算：艺人可获得各流媒体平台（Spotify、Apple Music、YouTube、TikTok 等）实收净收益（Net Receipts）的 85%，发行方收取 15% 服务费，且不设跨项目交叉抵扣（No Cross-Collateralization）。发行方须按月提供明细并执行 Net-30 结算，最低提现门槛仅 50 美元等值金额。
4. 数据透明与审计权：艺人享有实时流媒体数据后台查看权限，并有权提前 14 天书面通知后每年对发行方版税账目进行一次审计。
5. 解约与下架条款：任一方若发生实质性违约且在收到通知后 30 天内未予纠正，另一方有权解除协议。协议期满或终止后，发行方须在 14 个工作日内完成全平台下架，并将全部 ISRC/UPC 编码资料归还艺人。`,
  },
  {
    id: 'good-producer-agreement',
    quality: 'good',
    category: '制作人协议 (Producer Deal)',
    title: '音乐制作人聘用与版税分成协议（预付定金 + 公平版税 + 50% Kill Fee）',
    summary: '签约预付 50% 定金、母带 20% 与词曲 50% 分成、明确署名权及 50% 中止补偿金。',
    text: `音乐制作服务与制作人版税分成协议

1. 工作范围与交付：制作人同意于 21 天内完成单曲编曲、混音并交付完整伴奏及 24-bit WAV 分轨文件（Stems），包含最多 3 轮合理修改。
2. 制作费与项目取消补偿（Kill Fee）：艺人同意支付基础制作费人民币 15,000 元（签约当日支付 50% 定金，交付完整分轨后支付余款 50%）。若伴奏交付后非因制作人过错而由艺人取消项目，艺人须支付 50% Kill Fee 以补偿已完成之工作。
3. 母带与词曲版税分成：母带净收益由艺人获得 80%、制作人获得 20%（仅扣除实际第三方发行渠道费用，不得扣除隐性厂牌管理杂费）；词曲出版版权（Publishing）按 50% / 50% 分配。
4. 署名权与作品展示：艺人须在所有流媒体平台、歌曲介绍及官方 MV 中准确标注制作人署名（"Produced by [制作人名称]"），制作人亦可在个人作品集中展示该作品。
5. 账目结算：母带版税按季度汇总，并于每季度结束后 30 天内附原始发行商报表完成支付。`,
  },
  {
    id: 'good-brand-sponsorship',
    quality: 'good',
    category: '品牌赞助合作 (Brand Deal)',
    title: '品牌推广与信息流投放协议（限 90 天投流 + 严禁 AI 训练）',
    summary: '50% 预付定金、尾款 Net-30、限改 2 次、广告投流限 90 天且严禁采集声音形象训练 AI。',
    text: `创作者赞助内容制作与限时授权协议

1. 交付内容与修改次数：创作者同意制作 1 条 TikTok/抖音短视频（45–60 秒）及 1 条 Instagram Reels/小红书视频以推广品牌耳机产品，总报酬为人民币 30,000 元，含最多 2 轮符合既定 Brief 的修改。
2. 付款节点与 Kill Fee：品牌方须于签约当日开机前支付 50% 定金，并于内容发布后 30 天内（Net-30）结清余款 50%（逾期按月息 1.5% 计息）。若开拍后品牌方取消项目须支付 50% Kill Fee；交付终剪成片后取消须支付 100% 全额。
3. 有限授权与禁止 AI 训练：创作者仅授予品牌方自发布之日起 90 天内的非独家付费广告投流授权（Whitelisting）。如需续期须另签书面协议并按每 90 天加付基础报酬的 25%。严禁品牌方将创作者的声音、肖像或内容用于训练生成式 AI 模型或合成数字替身。
4. 窄范围竞业限制：创作者仅承诺在活动上线起 30 天内不承接直接竞品耳机品牌的推广合作，其余科技及生活方式品类不受限制。`,
  },
  {
    id: 'good-artist-management',
    quality: 'good',
    category: '艺人经纪 (Management)',
    title: '艺人经纪管理协议（净收入 15% 佣金 + 阶梯递减日落条款）',
    summary: '仅按净收入抽取 15% 佣金、无单方全权代签授权、解约后佣金逐年递减至 0%。',
    text: `艺人个人经纪代理协议（行业公平标准版）

1. 合约期限与业绩指标：初始期限为 18 个月。双方协商一致可提前 60 天书面解约；若经纪人首 12 个月内促成的演出及商业合作总额未达最低门槛，艺人亦有权书面解约。
2. 净收入佣金制：经纪人仅可就合约期内由其实际促成签约之项目净收入（Net Income，即总收入扣除实际巡演制作费、乐手劳务、差旅及舞美音响成本后）提取 15% 佣金，不包含签约前艺人既有的合作项目。
3. 公平日落条款（Sunset Clause）：合约期满或终止后，经纪人对合约期内已正式签署的项目佣金按比例递减：解约后第 1 年 10%、第 2 年 5%、第 3 年起降至 0%。
4. 支出审批与签字权限：经纪人不享有不可撤销的全权委托授权（Power of Attorney），未经艺人逐笔书面同意，不得擅自代签具备约束力的商业合同或代收支票。单笔超过约定期限额度的垫付费用须事先书面获批。
5. 财务透明：所有客户款项汇入艺人账户或双方共管可查账户，并按季度核对佣金明细。`,
  },
  {
    id: 'good-sync-publishing',
    quality: 'good',
    category: '词曲与影视授权 (Sync)',
    title: '联合出版与影视配乐授权协议（3 年到期归还 + 商业广告需艺人审批）',
    summary: '3 年期限到期自动归还权利、Sync 净收益 50/50、词曲作者需事前批准商业广告用途。',
    text: `联合版权代理与影视配乐授权管理协议（Sync & Co-Publishing）

1. 管理期限与收尾期：针对艺人指定的 8 首歌曲提供为期 3 年的版权管理服务。期满后出版方仅可就合约期内已发生收益保留不超过 1 年的代收期，届满后 100% 管理权限自动归还作者。
2. 词曲作者份额归属：作者保留 100% 的词曲作者份额（Writer's Share，占总版权 50%），通过所属版权协会（PRO）直接收取；出版方于合约期内代管出版商份额（50%）。
3. Sync 与版税分配：影视剧、广告及游戏配乐净授权费（Net Sync Fees）由作者与出版方按 50% / 50% 分配（海外子代理费上限 15%）；出版方名下机械复制与公开表演版税按作者 75% / 出版方 25% 分配。
4. 事前审批权：未经作者对品牌名称、使用场景及报酬的书面同意，出版方不得将作品授权用于政治宣传、博彩、烟酒或任何商业广告。
5. 账目结算：每季度结束后 45 天内出具报告并付款，随附音乐使用清单（Cue Sheets）及原始授权发票副本。`,
  },
];

const BAD_SAMPLE_CONTRACTS_ZH: SampleContract[] = [
  {
    id: 'bad-label-360',
    quality: 'bad',
    category: '360 全约陷阱 (Record Deal)',
    title: '霸王 360 唱片合约（永久买断母带 + 演艺代言全渠道抽成 30%）',
    summary: '单方面续约长达 5 年、以雇佣作品名义永久夺走母带、商演与副业收入总计抽成 30%。',
    text: `独家唱片录制与 360 度艺人全约管理协议

1. 合约期限与单方续约权：初始期限 2 年，唱片公司享有单方面绝对选择权可连续自动续约 3 次（每次 1 年），艺人无权拒绝。
2. 地域与排他束缚：全球独家约束。未经唱片公司事先书面许可，艺人不得为任何第三方或以个人名义录制、客串或发布任何音频与视频作品。
3. 雇佣作品与永久买断（Work for Hire）：合约期内创作的全部录音母带（Masters）、MV 及音乐作品均视为“雇佣作品”，在全宇宙范围内永久（In Perpetuity）100% 归唱片公司独家所有。
4. 版税与全额回本扣费（Recoupment）：艺人仅可在唱片公司 100% 扣回录音费、宣发费、MV 制作费、巡演补贴及额外加收 25% 的公司管理费后，方可分得净收入的 20%，且唱片公司有权再预留最高 15% 的损耗准备金。
5. 360 全渠道抽成：合约期内及期满后 2 年内，艺人所有现场演出、品牌代言、周边商品及 YouTube/TikTok 创作者收入，均须按税前毛收入（Gross Revenue）向唱片公司缴纳 30% 分成。
6. 结算周期：每半年出账一次并在出账后 90 天（Net-90）付款；艺人若未在 6 个月内提出查账即视为永久放弃审计权。`,
  },
  {
    id: 'bad-brand-ai-trap',
    quality: 'bad',
    category: '品牌与 AI 陷阱 (Brand Deal)',
    title: '高风险品牌推广合同（Net-90 账期 + 无违约金 + 永久采集人脸声音训练 AI）',
    summary: '无定金、拍完也可零补偿解约、无限次修改、并永久拿创作者人脸和声音去训练 AI。',
    text: `创作者商业赞助内容制作与全权利授予协议

1. 交付要求：创作者须制作 2 条 TikTok 视频（60 秒）及 1 条 YouTube 植入视频推广品牌饮料，总打包价为人民币 20,000 元。
2. 付款条件：无任何预付定金，品牌方在内容公开上线且收到发票后 90 天内（Net-90）一次性付款。
3. 单方取消且无 Kill Fee：在视频正式公开上线前，品牌方有权随时无条件取消本协议且无需支付任何赔偿或补偿（无 Kill Fee），即便创作者已完成全部拍摄与剪辑。
4. 永久使用权与 AI 训练授权：创作者不可撤销地授予品牌方全球免费、永久有效（In Perpetuity）的剪辑、投流（Whitelisting）及转授权权利，并允许品牌方使用创作者的肖像、面部特征与声音训练未来的生成式 AI 模型。
5. 超宽泛竞业禁令：自活动开始起 12 个月内，创作者禁止推广、提及或合作任何食品、饮料、生活方式或零售品牌。
6. 无限次修改：品牌方有权要求无限次修改直至完全满意，方才起算付款流程。`,
  },
  {
    id: 'bad-producer-buyout',
    quality: 'bad',
    category: '制作人买断 (Buyout)',
    title: '代工买断制作人协议（0% 版税 + 终身禁署名 + 无限连带赔偿）',
    summary: '低价一次性买断 100% 版权、永久剥夺署名与作品集展示权、并由制作人承担全部侵权诉讼。',
    text: `幽灵制作（Ghost Production）一次性买断及弃权协议

1. 工作范围与买断费：制作人须完成 1 首商业歌曲的作曲、编曲、人声录制、混音及母带处理，买断总价仅人民币 5,000 元，于甲方验收终版母带后 30 天内支付。
2. 彻底买断与 0% 版税：词曲版权（Composition）及录音母带（Master Recording）100% 作为雇佣作品（Work Made for Hire）全球永久归甲方所有。制作人放弃未来一切流媒体、词曲、演出及配乐版税（分成 0%）。
3. 放弃精神权利与保密禁令：制作人不可撤销地放弃全部人身权（Moral Rights），终身不得主张作者身份、不得放入个人作品集，亦不得公开署名（终身保密条款）。
4. 无限次重做：交付后 6 个月内，甲方可无限次要求重构编曲、更改速度 BPM 或重录人声，且不另付费用。
5. 单方无限法律赔偿：若因第三方版权争议引发诉讼，即便参考文件或人声由甲方提供，制作人仍须承担无限额连带赔偿与应诉费用。`,
  },
  {
    id: 'bad-live-event-trap',
    quality: 'bad',
    category: '现场演出陷阱 (Live Event)',
    title: '音乐节演出霸王协议（150 公里排他半年 + 24 小时前取消零赔付 + 永久售卖现场录像）',
    summary: '禁演半径 150 公里长达 6 个月、演出前 24 小时取消不付钱、主办方永久商用 4K 现场录像。',
    text: `现场演唱会及音乐节艺人演出聘用协议

1. 演出与报酬：艺人同意现场演出 45 分钟，总演出费人民币 25,000 元，演出结束 60 天后付款，无预付定金。
2. 严苛地域排他条款（Radius Clause）：演出前 90 天及演出后 90 天内，禁止艺人在距场地 150 公里半径内承接任何公开、私人、校园或企业商演，违者须立即支付人民币 100,000 元违约金。
3. 临阵取消不赔付：主办方有权最迟于登台前 24 小时因天气、门票销量不佳或档期调整取消艺人演出，且无需支付任何演出费、差旅或团队补贴。
4. 现场录像永久买断：主办方全球永久独家拥有整场 4K 视频与音频录制版权（In Perpetuity），并可制作发行现场专辑、在 YouTube 变现或用于商业广告，艺人分成 0%。
5. 延误扣款：若演出开场延误，无论是否因场地试音或主办方设备故障导致，一律直接扣除艺人演出费的 50%。`,
  },
  {
    id: 'bad-management-lockin',
    quality: 'bad',
    category: '经纪锁死条款 (Lock-in)',
    title: '艺人经纪锁死合同（总流水抽成 35% + 自动续约 2 年 + 天价违约金）',
    summary: '按税前毛收入抽成 35%、自动续约不停转、拥有不可撤销代签合同与代收款全权。',
    text: `独家艺人经纪与全权代理绑定协议

1. 期限与自动续约：初始期限 3 年，期满后自动连续顺延每次 2 年，除非艺人恰好于到期前 180 天以挂号信书面提出终止。艺人若提前解约须立即支付巨额违约金。
2. 毛收入抽成与终身日落条款：经纪人按艺人一切音乐、商演、代言及个人副业税前毛收入（Gross Revenue，不扣除乐队、差旅、制作及税费）抽取 35% 佣金。期满后，凡合约期内经纪人曾发邮件接洽过的客户，艺人仍须终身（In Perpetuity）支付 25% 佣金。
3. 不可撤销全权委托书（Power of Attorney）：艺人授予经纪人不可撤销之全权，可不经艺人逐案批准直接谈判、签署具法律约束力之商业合约，并将全部客户款项 100% 汇入经纪人账户。
4. 禁止私接工作：艺人不得直接与品牌或主办方达成合作，否则仍须按毛收入向经纪人缴纳全额 35% 佣金。`,
  },
];

export function getSampleContracts(locale: Locale): {
  good: SampleContract[];
  bad: SampleContract[];
} {
  if (locale === 'en') {
    return { good: GOOD_SAMPLE_CONTRACTS_EN, bad: BAD_SAMPLE_CONTRACTS_EN };
  }
  if (locale === 'zh') {
    return { good: GOOD_SAMPLE_CONTRACTS_ZH, bad: BAD_SAMPLE_CONTRACTS_ZH };
  }
  return { good: GOOD_SAMPLE_CONTRACTS, bad: BAD_SAMPLE_CONTRACTS };
}

export const SAMPLE_CONTRACTS: SampleContract[] = [
  ...GOOD_SAMPLE_CONTRACTS,
  ...BAD_SAMPLE_CONTRACTS,
];
