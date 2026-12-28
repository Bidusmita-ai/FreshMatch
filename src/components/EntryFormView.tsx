import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, CloudOff, Mic, Square } from 'lucide-react';
import {
  DEFAULT_MARKET_NOW_MIN,
  MARKET_ZONES,
  minutesToTimeString,
  timeStringToMinutes,
} from '../data/marketData';
import { SAMPLE_MESSAGES, Translations } from '../i18n/translations';
import {
  BuyerType,
  DemandRequest,
  Language,
  ParsedEntryResponse,
  QualityGrade,
  SupplyListing,
  UserRole,
} from '../types/freshmatch';

interface EntryFormViewProps {
  role: UserRole;
  language: Language;
  isEffectiveOffline: boolean;
  nowMin: number;
  t: Translations;
  onSaveSupply: (entry: Omit<SupplyListing, 'id' | 'status' | 'revision' | 'syncStatus' | 'createdOrder' | 'originalQuantityKg' | 'lastConfirmedMin'>) => void;
  onSaveDemand: (entry: Omit<DemandRequest, 'id' | 'status' | 'syncStatus' | 'createdOrder'>) => void;
}

const FIELD_LABELS: Record<string, Record<Language, string>> = {
  quantityKg: { en: 'Quantity (kg)', hi: 'मात्रा (किलो)', or: 'ପରିମାଣ (କିଗ୍ରା)' },
  zoneId: { en: 'Location', hi: 'स्थान', or: 'ସ୍ଥାନ' },
  pricePerKg: { en: 'Price per kg', hi: 'भाव प्रति किलो', or: 'କିଗ୍ରା ପିଛା ଦର' },
  grade: { en: 'Quality grade', hi: 'गुणवत्ता ग्रेड', or: 'ମାନ ଗ୍ରେଡ୍' },
  availableFrom: { en: 'Available from', hi: 'उपलब्ध (से)', or: 'ଉପଲବ୍ଧ (ଠାରୁ)' },
  availableUntil: { en: 'Available until', hi: 'उपलब्ध (तक)', or: 'ଉପଲବ୍ଧ (ପର୍ଯ୍ୟନ୍ତ)' },
  sellBy: { en: 'Sell-by time', hi: 'अंतिम बिक्री समय', or: 'ବିକ୍ରି ଶେଷ ସମୟ' },
  neededBy: { en: 'Needed by', hi: 'कब तक चाहिए', or: 'କେବେ ସୁଦ୍ଧା ଦରକାର' },
  name: { en: 'Name', hi: 'नाम', or: 'ନାମ' },
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

export function EntryFormView({
  role,
  language,
  isEffectiveOffline,
  nowMin,
  t,
  onSaveSupply,
  onSaveDemand,
}: EntryFormViewProps) {
  const [message, setMessage] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [followUpQuestion, setFollowUpQuestion] = useState<string>('');
  const [parsedApplied, setParsedApplied] = useState(false);

  // Form fields (intentionally blank where user hasn't entered or AI found null)
  const [name, setName] = useState('');
  const [buyerType, setBuyerType] = useState<BuyerType>('kirana');
  const [quantityKg, setQuantityKg] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [pricePerKg, setPricePerKg] = useState('');
  const [grade, setGrade] = useState<QualityGrade | ''>('');
  const [availableFrom, setAvailableFrom] = useState(minutesToTimeString(nowMin || DEFAULT_MARKET_NOW_MIN));
  const [availableUntil, setAvailableUntil] = useState('');
  const [sellBy, setSellBy] = useState('');
  const [neededBy, setNeededBy] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const applyParsedResult = (data: ParsedEntryResponse) => {
    // Only overwrite fields explicitly returned (never guess or fabricate!)
    if (data.quantityKg !== null) setQuantityKg(String(data.quantityKg));
    if (data.zoneId !== null) setZoneId(data.zoneId);
    if (data.pricePerKg !== null) setPricePerKg(String(data.pricePerKg));
    if (data.grade !== null) setGrade(data.grade);
    if (data.name !== null) setName(data.name);

    if (role === 'farmer') {
      setAvailableFrom(data.availableFrom ?? '');
      setAvailableUntil(data.availableUntil ?? '');
      setSellBy(data.sellBy ?? '');
    } else {
      if (data.buyerType !== null) setBuyerType(data.buyerType);
      setNeededBy(data.neededBy ?? '');
    }

    setMissingFields(data.missingFields || []);
    setFollowUpQuestion(data.followUpQuestion || '');
    setParsedApplied(true);
    setFormError(null);
  };

  const handleParseText = async (overrideText?: string) => {
    const textToParse = (overrideText ?? message).trim();
    if (!textToParse) {
      setAiError(t.form.requiredFieldMsg);
      return;
    }
    if (isEffectiveOffline) {
      setAiError(t.form.aiOfflineNote);
      return;
    }

    setIsParsing(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToParse, role, language }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAiError(data?.error || 'Could not parse message right now.');
        return;
      }
      applyParsedResult(data as ParsedEntryResponse);
    } catch {
      setAiError(t.form.aiOfflineNote);
    } finally {
      setIsParsing(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    if (isEffectiveOffline) {
      setAiError(t.form.aiOfflineNote);
      return;
    }
    setAiError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setAiError(t.form.voiceError);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) {
          setAiError(t.form.voiceError);
          return;
        }
        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: blob.type || 'audio/webm',
              language,
            }),
          });
          const data = await resp.json();
          if (!resp.ok || !data?.transcript) {
            setAiError(data?.error || t.form.voiceError);
            return;
          }
          setMessage(data.transcript);
          await handleParseText(data.transcript);
        } catch {
          setAiError(t.form.voiceError);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setAiError(t.form.voiceError);
      setIsRecording(false);
    }
  };

  const handleClearMissing = (field: string) => {
    setMissingFields((prev) => prev.filter((f) => f !== field));
  };

  const isFieldMissing = (field: string) => missingFields.includes(field);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const qty = Number(quantityKg);
    const price = Number(pricePerKg);
    const trimmedName = name.trim();

    if (!trimmedName || !Number.isFinite(qty) || qty <= 0 || !zoneId || !Number.isFinite(price) || price <= 0 || !grade) {
      setFormError(t.form.requiredFieldMsg);
      return;
    }

    if (role === 'farmer') {
      const fromMin = timeStringToMinutes(availableFrom);
      const untilMin = timeStringToMinutes(availableUntil);
      const sellByMin = timeStringToMinutes(sellBy);
      if (fromMin === null || untilMin === null || sellByMin === null) {
        setFormError(t.form.requiredFieldMsg);
        return;
      }
      if (untilMin <= fromMin || sellByMin <= fromMin) {
        setFormError(t.form.timeOrderErr);
        return;
      }

      onSaveSupply({
        farmerName: trimmedName,
        quantityKg: Math.round(qty),
        zoneId,
        availableFromMin: fromMin,
        availableUntilMin: untilMin,
        pricePerKg: Math.round(price * 10) / 10,
        grade,
        sellByMin,
        sourceNote: message.trim() || undefined,
      });
    } else {
      const needMin = timeStringToMinutes(neededBy);
      if (needMin === null) {
        setFormError(t.form.requiredFieldMsg);
        return;
      }
      onSaveDemand({
        buyerName: trimmedName,
        buyerType,
        quantityKg: Math.round(qty),
        zoneId,
        neededByMin: needMin,
        maxPricePerKg: Math.round(price * 10) / 10,
        minGrade: grade,
        sourceNote: message.trim() || undefined,
      });
    }
  };

  const samples = SAMPLE_MESSAGES[language][role];
  const inputBase =
    'w-full min-h-[48px] px-3.5 rounded-xl bg-white text-base text-[#1C1B18] border transition-colors';
  const inputNormal = `${inputBase} border-[#CFCAC0] focus:border-[#C83226]`;
  const inputMissing = `${inputBase} border-[#C2781F] bg-[#FBF3E6]/60`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1B18]">
          {role === 'farmer' ? t.form.farmerTitle : t.form.buyerTitle}
        </h1>
        <p className="mt-1 text-base text-[#57554E]">
          {role === 'farmer' ? t.form.farmerSub : t.form.buyerSub}
        </p>
      </div>

      {/* Text & Voice Extraction Panel */}
      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#1C1B18]">{t.form.aiBoxTitle}</h2>
          {isEffectiveOffline && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C4E0B]">
              <CloudOff className="w-4 h-4" aria-hidden="true" />
              {t.toolbar.offline}
            </span>
          )}
        </div>
        <p className="text-sm text-[#57554E] leading-relaxed">{t.form.aiBoxHint}</p>

        {isEffectiveOffline ? (
          <div className="p-3.5 rounded-xl bg-[#FBF3E6] border border-[#E4C28C] text-sm text-[#6E3D07]">
            {t.form.aiOfflineNote}
          </div>
        ) : (
          <>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={role === 'farmer' ? t.form.aiPlaceholderFarmer : t.form.aiPlaceholderBuyer}
              className="w-full p-3.5 rounded-xl border border-[#CFCAC0] bg-[#FAF9F6] focus:bg-white text-base text-[#1C1B18] leading-relaxed resize-y"
            />

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57554E]">
              <span className="font-medium">{t.form.sampleLabel}:</span>
              {samples.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(sample)}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-[#F0EFEA] hover:bg-[#E4E1D9] text-[#1C1B18] cursor-pointer transition-colors"
                >
                  {sample.length > 52 ? `${sample.slice(0, 52)}…` : sample}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleParseText()}
                disabled={isParsing || isRecording || isTranscribing}
                className="min-h-[48px] px-5 rounded-xl bg-[#1C1B18] hover:bg-[#33312C] disabled:opacity-50 text-white text-sm sm:text-base font-semibold cursor-pointer transition-colors"
              >
                {isParsing ? t.form.parsingBtn : t.form.parseBtn}
              </button>

              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="min-h-[48px] px-5 rounded-xl bg-[#C83226] hover:bg-[#A6261C] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  {t.form.micStop}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={isParsing || isTranscribing}
                  className="min-h-[48px] px-5 rounded-xl border border-[#CFCAC0] bg-[#FAF9F6] hover:bg-[#F0EFEA] disabled:opacity-50 text-[#1C1B18] text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Mic className="w-4 h-4 text-[#C83226]" aria-hidden="true" />
                  {isTranscribing ? t.form.micTranscribing : t.form.micStart}
                </button>
              )}

              {isRecording && (
                <span className="text-sm font-medium text-[#C83226]">{t.form.micRecording}</span>
              )}
            </div>
          </>
        )}

        {aiError && (
          <div className="p-3.5 rounded-xl bg-[#FDF0EE] border border-[#EAB7B1] text-sm text-[#8F1F16] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{aiError}</span>
          </div>
        )}

        {parsedApplied && missingFields.length > 0 && (
          <div className="p-4 rounded-xl bg-[#FBF3E6] border border-[#E4C28C] text-sm text-[#6E3D07] space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {t.form.missingBannerTitle}
            </div>
            <p>
              {missingFields
                .map((f) => FIELD_LABELS[f]?.[language] ?? f)
                .join(' · ')}
            </p>
            {followUpQuestion && <p className="text-[#1C1B18] font-medium pt-0.5">{followUpQuestion}</p>}
          </div>
        )}

        {parsedApplied && missingFields.length === 0 && (
          <div className="p-3.5 rounded-xl bg-[#EBF4EE] border border-[#BBD8C6] text-sm text-[#1F633C] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.form.reviewNotice}</span>
          </div>
        )}
      </section>

      {/* Main Manual / Review Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={role === 'farmer' ? 'sm:col-span-2' : ''}>
            <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-name">
              {role === 'farmer' ? t.form.nameLabelFarmer : t.form.nameLabelBuyer} *
            </label>
            <input
              id="fm-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                handleClearMissing('name');
              }}
              className={inputNormal}
              placeholder={role === 'farmer' ? 'e.g. Suresh Behera' : 'e.g. Shree Kirana Store'}
            />
          </div>

          {role === 'buyer' && (
            <div>
              <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-btype">
                {t.form.buyerTypeLabel} *
              </label>
              <select
                id="fm-btype"
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value as BuyerType)}
                className={inputNormal}
              >
                <option value="kirana">{t.market.kirana}</option>
                <option value="restaurant">{t.market.restaurant}</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-qty">
              {t.form.qtyLabel} *
            </label>
            <input
              id="fm-qty"
              type="number"
              min={1}
              max={50000}
              step="1"
              inputMode="numeric"
              value={quantityKg}
              onChange={(e) => {
                setQuantityKg(e.target.value);
                handleClearMissing('quantityKg');
              }}
              className={`${isFieldMissing('quantityKg') ? inputMissing : inputNormal} tabular-nums`}
              placeholder="e.g. 80"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-price">
              {role === 'farmer' ? t.form.priceLabelFarmer : t.form.priceLabelBuyer} *
            </label>
            <input
              id="fm-price"
              type="number"
              min={1}
              max={500}
              step="0.5"
              inputMode="decimal"
              value={pricePerKg}
              onChange={(e) => {
                setPricePerKg(e.target.value);
                handleClearMissing('pricePerKg');
              }}
              className={`${isFieldMissing('pricePerKg') ? inputMissing : inputNormal} tabular-nums`}
              placeholder="e.g. 24"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-zone">
              {t.form.zoneLabel} *
            </label>
            <select
              id="fm-zone"
              value={zoneId}
              onChange={(e) => {
                setZoneId(e.target.value);
                handleClearMissing('zoneId');
              }}
              className={isFieldMissing('zoneId') ? inputMissing : inputNormal}
            >
              <option value="">{t.form.selectOption}</option>
              {MARKET_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-grade">
              {role === 'farmer' ? t.form.gradeLabelFarmer : t.form.gradeLabelBuyer} *
            </label>
            <select
              id="fm-grade"
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value as QualityGrade);
                handleClearMissing('grade');
              }}
              className={isFieldMissing('grade') ? inputMissing : inputNormal}
            >
              <option value="">{t.form.selectOption}</option>
              <option value="A">{t.form.gradeA}</option>
              <option value="B">{t.form.gradeB}</option>
              <option value="C">{t.form.gradeC}</option>
            </select>
          </div>

          {role === 'farmer' ? (
            <>
              <div>
                <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-from">
                  {t.form.availFromLabel} *
                </label>
                <input
                  id="fm-from"
                  type="time"
                  value={availableFrom}
                  onChange={(e) => {
                    setAvailableFrom(e.target.value);
                    handleClearMissing('availableFrom');
                  }}
                  className={`${isFieldMissing('availableFrom') ? inputMissing : inputNormal} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-until">
                  {t.form.availUntilLabel} *
                </label>
                <input
                  id="fm-until"
                  type="time"
                  value={availableUntil}
                  onChange={(e) => {
                    setAvailableUntil(e.target.value);
                    handleClearMissing('availableUntil');
                  }}
                  className={`${isFieldMissing('availableUntil') ? inputMissing : inputNormal} tabular-nums`}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-sellby">
                  {t.form.sellByLabel} *
                </label>
                <input
                  id="fm-sellby"
                  type="time"
                  value={sellBy}
                  onChange={(e) => {
                    setSellBy(e.target.value);
                    handleClearMissing('sellBy');
                  }}
                  className={`${isFieldMissing('sellBy') ? inputMissing : inputNormal} tabular-nums`}
                />
              </div>
            </>
          ) : (
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[#1C1B18] mb-1.5" htmlFor="fm-needed">
                {t.form.neededByLabel} *
              </label>
              <input
                id="fm-needed"
                type="time"
                value={neededBy}
                onChange={(e) => {
                  setNeededBy(e.target.value);
                  handleClearMissing('neededBy');
                }}
                className={`${isFieldMissing('neededBy') ? inputMissing : inputNormal} tabular-nums`}
              />
            </div>
          )}
        </div>

        {formError && (
          <div className="p-3.5 rounded-xl bg-[#FDF0EE] border border-[#EAB7B1] text-sm text-[#8F1F16]">
            {formError}
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[52px] rounded-xl bg-[#C83226] hover:bg-[#A6261C] text-white text-base font-semibold cursor-pointer transition-colors active:scale-[0.99]"
        >
          {isEffectiveOffline
            ? t.form.saveOfflineBtn
            : role === 'farmer'
              ? t.form.saveSupplyBtn
              : t.form.saveDemandBtn}
        </button>
      </form>
    </div>
  );
}
