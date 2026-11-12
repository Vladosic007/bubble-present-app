"use client";
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  IconArrowLeft, IconCopy, IconCheck, IconCamera, IconLoader2,
  IconReceipt, IconAlertTriangle, IconShieldCheck,
} from '@tabler/icons-react';
import { getOrderToken, resetOrderToken } from '../../../lib/orderToken';
import { analyzeReceiptText } from '../../../lib/receiptCheck';
import { SBP_BANK, SBP_NAME, sbpPhoneDisplay, sbpPhonePlain } from '../../../lib/paymentConfig';

type Stage = 'idle' | 'reading' | 'ok' | 'fail' | 'uploading' | 'done';

// Сжатие фото до разумного размера перед OCR и загрузкой
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}
async function compress(file: File, maxDim = 1600, quality = 0.82): Promise<string> {
  const img = await loadImage(file);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no ctx');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}
async function runOCR(dataUrl: string, onProgress: (p: number) => void): Promise<string> {
  const mod: any = await import('tesseract.js');
  const Tesseract = mod.default || mod;
  const result: any = await Promise.race([
    Tesseract.recognize(dataUrl, 'rus', {
      langPath: 'https://tessdata.projectnaptha.com/4.0.0_fast',
      logger: (m: any) => { if (m.status === 'recognizing text') onProgress(Math.round((m.progress || 0) * 100)); },
    }),
    new Promise((_, rej) => setTimeout(() => rej(new Error('ocr_timeout')), 45000)),
  ]);
  return result?.data?.text || '';
}

export default function PayPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || '');
  const fileRef = useRef<HTMLInputElement>(null);

  const [total, setTotal] = useState<number | null>(null);
  const [status, setStatus] = useState<string>('pending_payment');
  const [loadingOrder, setLoadingOrder] = useState(true);

  const [stage, setStage] = useState<Stage>('idle');
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string>('');
  const [ocrText, setOcrText] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    let alive = true;
    fetch(`/api/order/status?id=${encodeURIComponent(id)}`)
      .then(r => r.json())
      .then(j => {
        if (!alive) return;
        if (typeof j.total === 'number') { setTotal(j.total); setStatus(j.status || 'pending_payment'); }
        else if (process.env.NODE_ENV === 'development') { setTotal(450); setStatus('pending_payment'); }
        setLoadingOrder(false);
      })
      .catch(() => { if (alive) { if (process.env.NODE_ENV === 'development') { setTotal(450); } setLoadingOrder(false); } });
    return () => { alive = false; };
  }, [id]);

  const copy = async (text: string, tag: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(tag); setTimeout(() => setCopied(''), 1500); } catch {}
  };

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setMsg('Нужен скриншот или фото чека'); setStage('fail'); return; }
    setMsg(''); setStage('reading'); setProgress(0);
    try {
      const dataUrl = await compress(file);
      setPreview(dataUrl);
      let text = '';
      try { text = await runOCR(dataUrl, setProgress); }
      catch { text = ''; } // таймаут/сбой OCR — не ловушка для клиента, разрешим ручную проверку
      setOcrText(text);
      const res = analyzeReceiptText(text, total || 0);
      setAttempts(a => a + 1);
      if (res.ok) { setStage('ok'); }
      else {
        setStage('fail');
        setMsg(res.amountFound
          ? 'Сумма нашлась, но это не похоже на чек перевода. Приложи полный скриншот.'
          : `Не нашли сумму ${total} ₽ на чеке. Проверь, что это скриншот перевода.`);
      }
    } catch {
      setStage('fail'); setMsg('Не удалось открыть файл. Попробуй другой скриншот.');
    }
  };

  const submit = async (override = false) => {
    if (!preview) return;
    setStage('uploading'); setMsg('');
    try {
      const res = await fetch('/api/order/receipt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: id, token: getOrderToken(), image: preview, ocrText, override }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        resetOrderToken();
        setStage('done');
        setTimeout(() => router.replace(`/order/${id}`), 900);
      } else {
        setStage(preview ? 'fail' : 'idle');
        setMsg(d.message || 'Не удалось отправить чек. Попробуй ещё раз.');
      }
    } catch {
      setStage('fail'); setMsg('Нет связи. Попробуй ещё раз.');
    }
  };

  // Заказ уже оплачен/обрабатывается — не показываем загрузку чека
  const alreadyHandled = ['review_payment', 'accepted', 'preparing', 'ready_for_pickup', 'ready_for_courier', 'on_the_way', 'delivering', 'completed'].includes(status);

  if (loadingOrder) return <div className="min-h-screen bg-base flex items-center justify-center text-muted text-[14px]">Загрузка…</div>;

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center gap-[8px] mb-[16px]">
        <button onClick={() => router.push('/')} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Оплата заказа #{id}</span>
      </div>

      {alreadyHandled ? (
        <div className="bg-surface rounded-[16px] p-[20px] text-center flex flex-col items-center gap-[10px]">
          <div className="w-[52px] h-[52px] rounded-full bg-accent/10 flex items-center justify-center"><IconShieldCheck size={26} className="text-accent" /></div>
          <div className="text-[15px] font-bold">Чек уже получен</div>
          <div className="text-[13px] text-muted">Проверяем оплату — как подтвердим, начнём готовить.</div>
          <button onClick={() => router.replace(`/order/${id}`)} className="mt-[6px] h-[44px] px-[22px] bg-accent text-cream rounded-[12px] font-bold text-[13px]">Статус заказа</button>
        </div>
      ) : (
        <>
          {/* Сумма + реквизиты */}
          <div className="bg-surface rounded-[16px] p-[16px] mb-[12px]">
            <div className="text-[12px] text-muted mb-[2px]">К переводу по СБП</div>
            <div className="text-[30px] font-extrabold mb-[14px]">{total} ₽</div>

            <button onClick={() => copy(sbpPhonePlain(), 'phone')} className="w-full flex items-center gap-[10px] bg-tint rounded-[12px] px-[12px] py-[11px] mb-[8px] active:scale-[0.99]">
              <div className="flex-1 text-left min-w-0">
                <div className="text-[11px] text-muted">Номер телефона</div>
                <div className="text-[16px] font-bold tracking-wide">{sbpPhoneDisplay()}</div>
              </div>
              <span className="flex items-center gap-[4px] text-accent text-[12px] font-bold shrink-0">{copied === 'phone' ? <><IconCheck size={15} />Скопировано</> : <><IconCopy size={15} />Копировать</>}</span>
            </button>

            <div className="flex gap-[8px]">
              <div className="flex-1 bg-tint rounded-[12px] px-[12px] py-[9px]">
                <div className="text-[11px] text-muted">Банк</div>
                <div className="text-[13px] font-bold">{SBP_BANK}</div>
              </div>
              <div className="flex-[1.4] bg-tint rounded-[12px] px-[12px] py-[9px] min-w-0">
                <div className="text-[11px] text-muted">Получатель</div>
                <div className="text-[13px] font-bold truncate">{SBP_NAME}</div>
              </div>
            </div>
          </div>

          {/* Инструкция */}
          <div className="bg-accent/[0.07] rounded-[14px] p-[13px] mb-[12px] text-[12.5px] leading-[1.55] text-ink/85">
            <div className="flex gap-[8px]"><span className="font-bold text-accent">1.</span><span>Открой банк, выбери <b>перевод по СБП</b> в <b>{SBP_BANK}</b> на номер выше — проверь получателя <b>{SBP_NAME}</b></span></div>
            <div className="flex gap-[8px] mt-[6px]"><span className="font-bold text-accent">2.</span><span>Переведи ровно <b>{total} ₽</b>.</span></div>
            <div className="flex gap-[8px] mt-[6px]"><span className="font-bold text-accent">3.</span><span>Загрузи сюда <b>чек/скриншот</b> перевода — проверим и начнём готовить.</span></div>
          </div>

          {/* Загрузка чека */}
          <input ref={fileRef} type="file" accept="image/*" onChange={onPick} className="hidden" />

          {preview && (
            <div className="relative mb-[12px] rounded-[14px] overflow-hidden border border-brd">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="чек" className="w-full max-h-[320px] object-contain bg-tint" />
              {stage === 'reading' && (
                <div className="absolute inset-0 bg-dark/55 flex flex-col items-center justify-center gap-[8px] text-cream">
                  <IconLoader2 size={26} className="animate-spin" />
                  <div className="text-[13px] font-bold">Проверяем чек… {progress > 0 ? progress + '%' : ''}</div>
                  <div className="text-[11px] opacity-80">распознаём сумму</div>
                </div>
              )}
            </div>
          )}

          {stage === 'ok' && (
            <div className="bg-[#E8F6EC] text-[#1C7A3D] rounded-[12px] px-[12px] py-[10px] mb-[10px] flex items-center gap-[8px] text-[13px] font-semibold">
              <IconShieldCheck size={18} />Чек распознан, сумма {total} ₽ совпала
            </div>
          )}
          {stage === 'fail' && msg && (
            <div className="bg-[#FBE9E7] text-[#C0392B] rounded-[12px] px-[12px] py-[10px] mb-[10px] flex items-start gap-[8px] text-[12.5px]">
              <IconAlertTriangle size={18} className="shrink-0 mt-[1px]" /><span>{msg}</span>
            </div>
          )}
          {stage === 'done' && (
            <div className="bg-[#E8F6EC] text-[#1C7A3D] rounded-[12px] px-[12px] py-[10px] mb-[10px] flex items-center gap-[8px] text-[13px] font-semibold">
              <IconCheck size={18} />Чек отправлен! Открываем статус…
            </div>
          )}

          {/* Кнопки */}
          {stage === 'ok' ? (
            <div className="flex gap-[8px]">
              <button onClick={() => fileRef.current?.click()} className="h-[50px] px-[16px] bg-tint text-muted rounded-[14px] text-[13px] font-bold active:scale-95">Другой</button>
              <button onClick={() => submit(false)} className="flex-1 h-[50px] bg-accent text-cream rounded-[14px] text-[15px] font-bold active:scale-[0.99] shadow-[0_8px_24px_rgba(92,69,145,0.3)]">Отправить чек</button>
            </div>
          ) : stage === 'uploading' ? (
            <button disabled className="w-full h-[50px] bg-accent/70 text-cream rounded-[14px] text-[15px] font-bold flex items-center justify-center gap-[8px]"><IconLoader2 size={18} className="animate-spin" />Отправляем…</button>
          ) : stage === 'done' ? null : (
            <>
              <button onClick={() => fileRef.current?.click()} disabled={stage === 'reading'} className="w-full h-[50px] bg-accent text-cream rounded-[14px] text-[15px] font-bold flex items-center justify-center gap-[8px] active:scale-[0.99] disabled:opacity-60 shadow-[0_8px_24px_rgba(92,69,145,0.3)]">
                {stage === 'reading' ? <><IconLoader2 size={18} className="animate-spin" />Проверяем…</> : <>{preview ? <IconCamera size={18} /> : <IconReceipt size={18} />}{preview ? 'Выбрать другой чек' : 'Загрузить чек'}</>}
              </button>
              {/* Ручная проверка — чтобы честный клиент не застрял, если OCR не распознал */}
              {stage === 'fail' && attempts >= 2 && preview && (
                <button onClick={() => submit(true)} className="w-full h-[44px] mt-[8px] bg-tint text-ink rounded-[12px] text-[12.5px] font-semibold active:scale-[0.99]">
                  Это точно чек — отправить на ручную проверку
                </button>
              )}
            </>
          )}

          <div className="text-[11px] text-muted text-center mt-[14px] leading-[1.5]">
            Чек нужен один раз — мы подтвердим оплату вручную и начнём готовить.<br />Фото чека видим только мы, никому не передаём.
          </div>
        </>
      )}
    </div>
  );
}
