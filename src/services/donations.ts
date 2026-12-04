import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type DonationStatus = 'pending' | 'verified';

export interface StoredDonation {
  id: string;
  donorName: string;
  amount: number;
  slipDataUrl: string;
  status: DonationStatus;
  dateKey: string;
  sessionId: string;
  createdAtMs: number;
}

const SESSION_STORAGE_KEY = 'dg_analytics_session_id';
const SAFE_SLIP_DATA_URL_REGEX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_SLIP_DATA_URL_LENGTH = 240_000;
const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024;

export function isSafeSlipDataUrl(value: string): boolean {
  return (
    typeof value === 'string' &&
    value.length >= 50 &&
    value.length <= MAX_SLIP_DATA_URL_LENGTH &&
    SAFE_SLIP_DATA_URL_REGEX.test(value)
  );
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const randomPart = Math.random().toString(36).slice(2, 12);
    const created = `dg_${Date.now().toString(36)}_${randomPart}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `dg_${Date.now().toString(36)}_anon`;
  }
}

function getCalendarDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

type SlipLocale = 'th' | 'en' | 'zh';

const DONATION_ERR_COPY: Record<
  SlipLocale,
  {
    unsupportedType: string;
    fileEmpty: string;
    fileTooLarge: string;
    unreadableImage: string;
    canvasUnsupported: string;
    slipTooComplex: string;
    nameRequired: string;
    amountInvalid: string;
    slipInvalid: string;
  }
> = {
  th: {
    unsupportedType: 'รองรับเฉพาะไฟล์รูปภาพสลิป (.jpg, .jpeg, .png, .webp) เท่านั้น',
    fileEmpty: 'ไฟล์รูปภาพว่างเปล่าหรือเสียหาย กรุณาเลือกไฟล์ใหม่อีกครั้ง',
    fileTooLarge: 'ไฟล์รูปภาพมีขนาดใหญ่เกิน 12 MB กรุณาเลือกไฟล์ที่เล็กลง',
    unreadableImage: 'ไม่สามารถอ่านไฟล์รูปภาพสลิปได้ กรุณาลองบันทึกภาพใหม่แล้วอัปโหลดอีกครั้ง',
    canvasUnsupported: 'เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ',
    slipTooComplex: 'ไม่สามารถบีบอัดรูปสลิปให้อยู่ในขนาดที่กำหนดได้ กรุณาครอปเฉพาะส่วนสลิปหรือลดขนาดรูปแล้วลองใหม่',
    nameRequired: 'กรุณากรอกชื่อผู้โดเนท',
    amountInvalid: 'กรุณาระบุจำนวนเงินที่โอนให้ถูกต้อง (มากกว่า 0 บาท)',
    slipInvalid: 'ไฟล์สลิปไม่ถูกต้องหรือมีขนาดใหญ่เกินกำหนด กรุณาอัปโหลดใหม่อีกครั้ง',
  },
  en: {
    unsupportedType: 'Only .jpg, .jpeg, .png, or .webp slip image files are supported.',
    fileEmpty: 'The selected image file appears empty or corrupted. Please choose another file.',
    fileTooLarge: 'Image file exceeds 12 MB. Please choose a smaller file.',
    unreadableImage: 'Unable to read this slip image. Please re-save or screenshot it and try again.',
    canvasUnsupported: 'This browser does not support client-side image compression.',
    slipTooComplex: 'Could not compress the slip below the upload size limit. Please crop around the slip and try again.',
    nameRequired: 'Please enter the donor name.',
    amountInvalid: 'Please enter a valid transfer amount (> 0 THB).',
    slipInvalid: 'The slip image is invalid or exceeds the allowed size. Please upload it again.',
  },
  zh: {
    unsupportedType: '仅支持上传 .jpg、.jpeg、.png 或 .webp 格式的转账凭证图片。',
    fileEmpty: '所选图片文件为空或已损坏，请重新选择图片。',
    fileTooLarge: '图片文件大小超过 12 MB，请选择更小的图片。',
    unreadableImage: '无法读取该凭证图片，请重新截图或保存后再试。',
    canvasUnsupported: '当前浏览器不支持本地图片压缩处理。',
    slipTooComplex: '无法将该图片压缩至允许的大小上限内，请裁剪多余边框或缩小尺寸后重试。',
    nameRequired: '请填写捐赠者姓名或昵称。',
    amountInvalid: '请输入有效的转账金额（大于 0 泰铢）。',
    slipInvalid: '凭证图片无效或体积过大，请重新上传。',
  },
};

function getSlipCopy(locale?: SlipLocale) {
  if (locale === 'en' || locale === 'zh') return DONATION_ERR_COPY[locale];
  return DONATION_ERR_COPY.th;
}

export async function compressSlipImage(
  file: File,
  locale: SlipLocale = 'th'
): Promise<string> {
  const copy = getSlipCopy(locale);
  const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension =
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!allowedMimeTypes.has(file.type) && !hasAllowedExtension) {
    throw new Error(copy.unsupportedType);
  }

  if (file.size <= 0) {
    throw new Error(copy.fileEmpty);
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(copy.fileTooLarge);
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          reject(new Error(copy.unreadableImage));
          return;
        }
        resolve(img);
      };
      img.onerror = () => reject(new Error(copy.unreadableImage));
      img.src = objectUrl;
    });

    const maxSideOptions = [600, 460, 360, 280];
    const qualityOptions = [0.68, 0.52, 0.38, 0.28];

    for (const maxSide of maxSideOptions) {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      try {
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error(copy.canvasUnsupported);
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, 0, 0, width, height);

        for (const quality of qualityOptions) {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (isSafeSlipDataUrl(dataUrl)) {
            return dataUrl;
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }

    throw new Error(copy.slipTooComplex);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function submitDonation(params: {
  donorName: string;
  amount: number;
  slipDataUrl: string;
  locale?: SlipLocale;
}): Promise<string> {
  const copy = getSlipCopy(params.locale);
  const cleanName = params.donorName.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error(copy.nameRequired);
  }

  const numericAmount = Number(params.amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 10_000_000) {
    throw new Error(copy.amountInvalid);
  }

  if (!isSafeSlipDataUrl(params.slipDataUrl)) {
    throw new Error(copy.slipInvalid);
  }

  const donationId = `don_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 9)}`;
  const path = `donations/${donationId}`;

  try {
    await setDoc(doc(db, 'donations', donationId), {
      donorName: cleanName,
      amount: Math.round(numericAmount * 100) / 100,
      slipDataUrl: params.slipDataUrl,
      status: 'pending',
      dateKey: getCalendarDateKey(),
      sessionId: getOrCreateSessionId(),
      createdAt: serverTimestamp(),
    });
    return donationId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeToDonations(
  onUpdate: (donations: StoredDonation[]) => void,
  onError: (error: Error) => void,
  maxResults = 100
): () => void {
  const path = 'donations';
  const boundedLimit = Math.max(25, Math.min(300, Math.floor(maxResults)));
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(boundedLimit));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredDonation[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt;
        const createdAtMs =
          ts instanceof Timestamp
            ? ts.toMillis()
            : typeof ts?.toMillis === 'function'
              ? ts.toMillis()
              : Date.now();

        const rawSlip = typeof d.slipDataUrl === 'string' ? d.slipDataUrl : '';

        return {
          id: docSnap.id,
          donorName: String(d.donorName || 'ไม่ระบุชื่อ'),
          amount: Number.isFinite(Number(d.amount)) ? Number(d.amount) : 0,
          slipDataUrl: isSafeSlipDataUrl(rawSlip) ? rawSlip : '',
          status: d.status === 'verified' ? 'verified' : 'pending',
          dateKey: String(d.dateKey || ''),
          sessionId: String(d.sessionId || ''),
          createdAtMs,
        };
      });
      onUpdate(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateDonationStatus(
  donationId: string,
  status: DonationStatus
): Promise<void> {
  const path = `donations/${donationId}`;
  try {
    await updateDoc(doc(db, 'donations', donationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteDonationRecord(donationId: string): Promise<void> {
  const path = `donations/${donationId}`;
  try {
    await deleteDoc(doc(db, 'donations', donationId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
