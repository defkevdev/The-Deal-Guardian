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
const MAX_SLIP_DATA_URL_LENGTH = 350_000;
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

export async function compressSlipImage(file: File): Promise<string> {
  const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension =
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!allowedMimeTypes.has(file.type) && !hasAllowedExtension) {
    throw new Error('รองรับเฉพาะไฟล์รูปภาพสลิป (.jpg, .jpeg, .png, .webp) เท่านั้น');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('ไฟล์รูปภาพมีขนาดใหญ่เกิน 12 MB กรุณาเลือกไฟล์ที่เล็กลง');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพสลิปได้'));
      img.src = objectUrl;
    });

    const maxSideOptions = [720, 560, 420];
    const qualityOptions = [0.74, 0.58, 0.44];

    for (const maxSide of maxSideOptions) {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ');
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
    }

    throw new Error('ไฟล์รูปภาพสลิปมีความละเอียดสูงเกินไป กรุณาครอปหรือลดขนาดรูปแล้วลองใหม่');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function submitDonation(params: {
  donorName: string;
  amount: number;
  slipDataUrl: string;
}): Promise<string> {
  const cleanName = params.donorName.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('กรุณากรอกชื่อผู้โดเนท');
  }

  const numericAmount = Number(params.amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 10_000_000) {
    throw new Error('กรุณาระบุจำนวนเงินที่โอนให้ถูกต้อง (มากกว่า 0 บาท)');
  }

  if (!isSafeSlipDataUrl(params.slipDataUrl)) {
    throw new Error('ไฟล์สลิปไม่ถูกต้องหรือมีขนาดใหญ่เกินกำหนด กรุณาอัปโหลดใหม่อีกครั้ง');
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
  onError: (error: Error) => void
): () => void {
  const path = 'donations';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));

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
