import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, X, RefreshCw, Crop, AlertCircle, CheckCircle2 } from 'lucide-react';
import CropModal from './CropModal';
import { useUI } from '../../hooks/UIProvider';

const FIELD_NAME = 'photoFile';
const MAX_KB = 200;
const ASPECT = 3 / 4;

const BODY_H = 200;
const PREVIEW_H = BODY_H - 26;
const PREVIEW_W = Math.round(PREVIEW_H * ASPECT);

const UploadPhoto = ({
    value,
    previewUrl = '',
    onChange,
    onValidationChange,
    forceShowError = false,
    disabled = false,
    required = false,
}) => {
    const { t } = useUI();

    // FIELD_LABEL is derived from t() — must be inside component
    const FIELD_LABEL = t('Candidate_Upload_Photo_Label');

    const [preview, setPreview] = useState(previewUrl || null);
    const [cropSrc, setCropSrc] = useState(previewUrl || null);
    const [showCrop, setShowCrop] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [camStream, setCamStream] = useState(null);
    const [showCam, setShowCam] = useState(false);
    const [camReady, setCamReady] = useState(false);
    const [error, setError] = useState(null);
    const [touched, setTouched] = useState(false);

    const fileRef = useRef(null);
    const videoRef = useRef(null);
    const hydratedRef = useRef(!!previewUrl);

    const reportValidation = useCallback((err) => {
        setError(err);
        onValidationChange?.(FIELD_NAME, err, FIELD_LABEL);
    }, [onValidationChange, FIELD_LABEL]);

    useEffect(() => {
        if (previewUrl && !hydratedRef.current) {
            hydratedRef.current = true;
            setPreview(previewUrl);
            setCropSrc(previewUrl);
            reportValidation(null);
        }
    }, [previewUrl, reportValidation]);

    const processFile = useCallback((file) => {
        setTouched(true);
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            reportValidation(t('Candidate_Upload_Validation_InvalidType')); return;
        }
        if (file.size > MAX_KB * 1024) {
            reportValidation(t('Candidate_Upload_Validation_TooLarge', { maxKb: MAX_KB })); return;
        }
        const reader = new FileReader();
        reader.onload = (e) => { setCropSrc(e.target.result); setShowCrop(true); };
        reader.readAsDataURL(file);
    }, [reportValidation, t]);

    const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const onDragLeave = () => setIsDragging(false);
    const onDrop = (e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) processFile(f); };
    const onFileChange = (e) => { const f = e.target.files[0]; if (f) processFile(f); e.target.value = ''; };
    const triggerPick = () => { if (!disabled) fileRef.current?.click(); };

    const onCropConfirm = useCallback((dataUrl) => {
        setShowCrop(false);
        setPreview(dataUrl);
        setCropSrc(dataUrl);
        fetch(dataUrl).then(r => r.blob()).then(blob => {
            const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
            reportValidation(null);
            onChange?.(file, dataUrl);
        });
    }, [onChange, reportValidation]);

    const openReCrop = useCallback(async () => {
        if (!cropSrc) return;
        if (cropSrc.startsWith('data:')) { setShowCrop(true); return; }
        try {
            const blob = await fetch(cropSrc).then(r => r.blob());
            const reader = new FileReader();
            reader.onload = (e) => { setCropSrc(e.target.result); setShowCrop(true); };
            reader.readAsDataURL(blob);
        } catch { setShowCrop(true); }
    }, [cropSrc]);

    const remove = () => {
        setPreview(null); setCropSrc(null); setTouched(true);
        reportValidation(required ? t('Candidate_Upload_Photo_Validation_Required') : null);
        onChange?.(null, null);
    };

    const openCamera = async () => {
        setShowCam(true); setCamReady(false);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
            });
            setCamStream(stream);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play().catch(() => { });
                    setCamReady(true);
                };
            }
        } catch (err) {
            setShowCam(false);
            reportValidation(
                err.name === 'NotAllowedError' ? t('Candidate_Upload_Camera_Error_NotAllowed') :
                    err.name === 'NotFoundError' ? t('Candidate_Upload_Camera_Error_NotFound') :
                        err.name === 'NotReadableError' ? t('Candidate_Upload_Camera_Error_NotReadable') :
                            t('Candidate_Upload_Camera_Error_Generic')
            );
        }
    };

    const closeCamera = useCallback(() => {
        camStream?.getTracks().forEach(t => t.stop());
        setCamStream(null); setCamReady(false); setShowCam(false);
        if (videoRef.current) videoRef.current.srcObject = null;
    }, [camStream]);

    const snapPhoto = useCallback(() => {
        const v = videoRef.current; if (!v?.videoWidth) return;
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        closeCamera();
        setCropSrc(c.toDataURL('image/jpeg', 0.92));
        setShowCrop(true);
    }, [closeCamera]);

    const showError = (touched || forceShowError) && !!error;
    const isUploaded = !!preview;

    return (
        <>
            <div className={[
                'flex flex-col rounded-2xl border-2 overflow-hidden bg-white transition-all duration-300',
                isUploaded ? 'border-emerald-300 shadow-[0_2px_16px_rgba(5,150,105,.12)]'
                    : showError ? 'border-rose-300'
                        : 'border-slate-200',
            ].join(' ')}>

                {/* HEADER */}
                <div className={[
                    'flex items-center gap-2.5 px-4 py-2.75 border-b border-slate-100 shrink-0 transition-colors duration-300',
                    isUploaded ? 'bg-emerald-50' : showError ? 'bg-rose-50' : 'bg-white',
                ].join(' ')}>
                    <div className={[
                        'w-8.5 h-8.5 rounded-[10px] flex items-center justify-center shrink-0 text-[15px] transition-colors',
                        isUploaded ? 'bg-emerald-100' : 'bg-blue-50',
                    ].join(' ')}>
                        {isUploaded ? <CheckCircle2 className="w-4.25 h-4.25 text-emerald-600" /> : '📷'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-slate-800 leading-tight">
                            {FIELD_LABEL}
                            {required && <span className="text-rose-500 ml-0.5">*</span>}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-[1.35]">
                            {t('Candidate_Upload_Photo_Spec')}
                        </p>
                        <span className={[
                            'inline-block mt-0.75 text-[10px] font-bold px-1.75 py-0.5 rounded-full leading-tight',
                            isUploaded ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600',
                        ].join(' ')}>
                            {isUploaded ? t('Candidate_Upload_Badge_Uploaded') : required ? t('Candidate_Upload_Badge_Required') : t('Candidate_Upload_Badge_Optional')}
                        </span>
                    </div>
                </div>

                {/* BODY */}
                <div className="flex items-center justify-center px-3 bg-white" style={{ minHeight: BODY_H, maxHeight: BODY_H }}>
                    {isUploaded ? (
                        <div className="rounded-[10px] overflow-hidden bg-[#eef2f7] shrink-0" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
                            <img src={preview} alt={FIELD_LABEL} className="w-full h-full object-cover block" />
                        </div>
                    ) : (
                        <div
                            onDragOver={!disabled ? onDragOver : undefined}
                            onDragLeave={!disabled ? onDragLeave : undefined}
                            onDrop={!disabled ? onDrop : undefined}
                            onClick={triggerPick}
                            className={[
                                'w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.25 text-center transition-all duration-200',
                                isDragging ? 'border-blue-400 bg-blue-50 scale-[1.01]'
                                    : showError ? 'border-rose-300 bg-rose-50'
                                        : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50 hover:scale-[1.01]',
                                disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
                            ].join(' ')}
                            style={{ height: BODY_H - 16 }}
                        >
                            <span className="text-[28px] leading-none">🖼️</span>
                            <p className="text-[12.5px] font-medium text-slate-600 mt-1" dangerouslySetInnerHTML={{ __html: t('Candidate_Upload_Dropzone_Label') }} />
                            <p className="text-[11px] text-slate-400">{t('Candidate_Upload_Dropzone_Types', { maxKb: MAX_KB })}</p>
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="shrink-0 px-3 pt-1.5 pb-3 bg-white space-y-1.5">
                    {showError && (
                        <div className="flex items-start gap-1.5 bg-rose-50 border border-rose-200 rounded-[9px] px-2.5 py-2 text-[11.5px] text-rose-700 leading-snug">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" /> {error}
                        </div>
                    )}
                    {!isUploaded && !showError && (
                        <p className="text-[11px] text-slate-400 text-center leading-snug px-1">
                            {t('Candidate_Upload_Photo_Hint')}
                        </p>
                    )}
                    {!disabled && (
                        <div className="flex gap-2">
                            {isUploaded ? (
                                <>
                                    <button type="button" onClick={openReCrop} className="flex-1 flex items-center justify-center gap-1.5 py-1.75 rounded-[10px] border border-slate-200 bg-white text-[11.5px] font-medium text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                                        <Crop className="w-3.25 h-3.25" /> {t('Candidate_Upload_Button_Recrop')}
                                    </button>
                                    <button type="button" onClick={remove} className="flex-1 flex items-center justify-center gap-1.5 py-1.75 rounded-[10px] border border-slate-200 bg-white text-[11.5px] font-medium text-slate-600 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 transition-all">
                                        <X className="w-3.25 h-3.25" /> {t('Candidate_Upload_Button_Remove')}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button type="button" onClick={openCamera} className="flex-1 flex items-center justify-center gap-1.5 py-1.75 rounded-[10px] border border-slate-200 bg-white text-[11.5px] font-medium text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all">
                                        <Camera className="w-3.25 h-3.25" /> {t('Candidate_Upload_Button_Camera')}
                                    </button>
                                    <button type="button" onClick={triggerPick} className="flex-1 flex items-center justify-center gap-1.5 py-1.75 rounded-[10px] border border-slate-200 bg-white text-[11.5px] font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all">
                                        <RefreshCw className="w-3.25 h-3.25" /> {t('Candidate_Upload_Button_Browse')}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={onFileChange} disabled={disabled} />

            {showCrop && cropSrc && (
                <CropModal src={cropSrc} aspect={ASPECT} title={t('Candidate_Upload_Photo_CropTitle')} onConfirm={onCropConfirm} onClose={() => setShowCrop(false)} />
            )}

            {/* Camera modal */}
            {showCam && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col" style={{ maxHeight: 'min(94vh, 560px)' }}>
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <Camera className="w-4 h-4 text-blue-500" /> {t('Candidate_Upload_Camera_Title')}
                            </h3>
                            <button type="button" onClick={closeCamera} className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="relative bg-black shrink-0" style={{ height: 280 }}>
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                            {!camReady && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75">
                                    <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    <p className="text-white/60 text-xs">{t('Candidate_Upload_Camera_Requesting')}</p>
                                </div>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-28 h-40 rounded-full border-2 border-dashed border-white/60" />
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-400 text-center py-2 px-4 shrink-0">
                            {t('Candidate_Upload_Camera_Guide')}
                        </p>
                        <div className="flex gap-3 px-5 pb-5 shrink-0">
                            <button type="button" onClick={closeCamera} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                                {t('Candidate_Upload_Camera_Cancel')}
                            </button>
                            <button type="button" onClick={snapPhoto} disabled={!camReady} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors">
                                <Camera className="w-4 h-4" /> {t('Candidate_Upload_Camera_Capture')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default UploadPhoto;