import { useState, useRef } from 'react';
import {
    Upload, Eye, Trash2, ShieldCheck, Info, FileText,
    FileImage, Hash, Calendar, CloudUpload,
    Loader2, Save, X, AlertCircle, Check,
} from 'lucide-react';
import { uploadToAzure, buildBlobName } from '../../api/services/base/azureBlobService';
import DocumentViewerModal from './ViewDocument';
import InputDate from './InputDate';
import ConfirmBox from './ConfirmBox';
import { useUI } from '../../hooks/UIProvider';

const COLORS = {
    blue: { dot: 'bg-blue-500', tag: 'bg-blue-50 text-blue-600 border-blue-200' },
    violet: { dot: 'bg-violet-500', tag: 'bg-violet-50 text-violet-600 border-violet-200' },
    emerald: { dot: 'bg-emerald-500', tag: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    amber: { dot: 'bg-amber-500', tag: 'bg-amber-50 text-amber-600 border-amber-200' },
    rose: { dot: 'bg-rose-500', tag: 'bg-rose-50 text-rose-600 border-rose-200' },
};

const fmtSize = (b) =>
    b < 1_048_576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1_048_576).toFixed(2)} MB`;

export default function UploadDocument({
    doc,
    value = {},
    onSave,
    onDelete,
    onClose,
    candidateId,
    entityType = 'candidate',
    fileRequired = false,
}) {
    const { t } = useUI();

    const [docNo, setDocNo] = useState(value.docNo || '');
    const [issDate, setIssDate] = useState(value.issueDate || '');
    const [fileUrl, setFileUrl] = useState(value.fileUrl || '');
    const [fileInfo, setFileInfo] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [upErr, setUpErr] = useState('');
    const [touched, setTouched] = useState({ docNo: false, issDate: false, file: false });
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState(false);
    const [viewerUrl, setViewerUrl] = useState('');
    const [saveErr, setSaveErr] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteErr, setDeleteErr] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const fileRef = useRef();

    const pal = COLORS[doc.color] || COLORS.blue;
    const hasFile = !!fileUrl;
    const ext = (fileInfo?.name || fileUrl || '').split('.').pop().toLowerCase();
    const fileIsReq = doc.isRequired || fileRequired;

    const errs = {
        docNo: doc.showDocNo && doc.isRequired && !docNo.trim() && touched.docNo ? t('Candidate_UploadDocument_Validation_FieldRequired', { label: doc.docNoLabel }) : '',
        issDate: doc.showIssueDate && doc.isRequired && !issDate && touched.issDate ? t('Candidate_UploadDocument_Validation_FieldRequired', { label: doc.issueDateLabel }) : '',
        file: fileIsReq && !hasFile && touched.file ? t('Candidate_UploadDocument_Validation_FileRequired', { documentName: doc.documentName }) : '',
    };

    const computeErrors = (no, date, url) => ({
        docNo: doc.showDocNo && doc.isRequired && !no.trim() ? t('Candidate_UploadDocument_Validation_FieldRequired', { label: doc.docNoLabel }) : '',
        issDate: doc.showIssueDate && doc.isRequired && !date ? t('Candidate_UploadDocument_Validation_FieldRequired', { label: doc.issueDateLabel }) : '',
        file: fileIsReq && !url ? t('Candidate_UploadDocument_Validation_FileRequired', { documentName: doc.documentName }) : '',
    });

    const validateFile = (f) => {
        const e = '.' + f.name.split('.').pop().toLowerCase();
        if (!doc.acceptedTypes.map((t) => t.toLowerCase()).includes(e))
            return t('Candidate_UploadDocument_Validation_FileInvalidType', { types: doc.acceptedTypes.join(', ') });
        if (f.size / (1024 * 1024) > doc.maxFileSizeMB)
            return t('Candidate_UploadDocument_Validation_FileTooLarge', { maxMB: doc.maxFileSizeMB });
        return null;
    };

    const handleFile = async (f) => {
        setTouched((p) => ({ ...p, file: true }));
        setUpErr('');
        const e = validateFile(f);
        if (e) { setUpErr(e); return; }

        setFileInfo({ name: f.name, size: f.size });
        setUploading(true);
        setProgress(0);
        try {
            const dynamicSlot = `document_${doc.documentId}`;
            const blobName = buildBlobName(
                entityType,
                candidateId,
                dynamicSlot,
                f,
                doc.blobFolder ? { blobFolder: doc.blobFolder } : {},
            );
            const { blobUrl } = await uploadToAzure({ file: f, blobName, onProgress: setProgress });
            setFileUrl(blobUrl);
        } catch (err) {
            setUpErr(err?.message || t('Candidate_UploadDocument_Error_UploadFailed'));
            setFileInfo(null);
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (uploading) return;
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
    };

    const handleSave = async () => {
        setTouched({ docNo: true, issDate: true, file: true });
        const currentErrors = computeErrors(docNo, issDate, fileUrl);
        if (Object.values(currentErrors).some(Boolean)) return;

        setSaving(true);
        setSaveErr('');
        try {
            const result = await onSave({ docNo, issueDate: issDate, fileUrl });
            if (result?.ok === false) {
                setSaveErr(result.error || t('Candidate_UploadDocument_Error_SaveFailed'));
            } else {
                setDone(true);
                await new Promise((r) => setTimeout(r, 700));
                onClose();
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        setDeleteErr('');
        try {
            const result = await onDelete?.();
            if (result?.ok === false) {
                setDeleteErr(result.error || t('Candidate_UploadDocument_Error_DeleteFailed'));
            } else {
                onClose();
            }
        } finally {
            setDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    return (
        <>
            {viewerUrl && (
                <DocumentViewerModal
                    url={viewerUrl}
                    name={doc.documentName}
                    onClose={() => setViewerUrl('')}
                />
            )}

            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <div className="w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">

                    {/* Header */}
                    <div className="flex items-start gap-4 p-5 border-b border-gray-100 bg-gray-50 rounded-t-2xl">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${pal.tag} border`}>
                            <FileText className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                            <h2 className="text-gray-900 font-bold text-[15px] truncate">{doc.documentName}</h2>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <p className="text-gray-400 text-xs">
                                    {hasFile ? t('Candidate_UploadDocument_Header_ReplaceDocument') : t('Candidate_UploadDocument_Header_UploadDocument')}
                                </p>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border
                                    ${doc.isRequired
                                        ? 'bg-red-50 text-red-600 border-red-200'
                                        : 'bg-gray-100 text-gray-500 border-gray-200'}`}
                                >
                                    {doc.isRequired
                                        ? <><ShieldCheck className="w-2.5 h-2.5" />{t('Candidate_UploadDocument_Header_Badge_Required')}</>
                                        : <><Info className="w-2.5 h-2.5" />{t('Candidate_UploadDocument_Header_Badge_Optional')}</>}
                                </span>
                            </div>
                            <div className="flex gap-1.5 mt-2 flex-wrap">
                                {doc.acceptedTypes.map((type) => (
                                    <span key={type} className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-500 border border-gray-200">
                                        {type.replace('.', '').toUpperCase()}
                                    </span>
                                ))}
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-500 border border-gray-200">
                                    Max {doc.maxFileSizeMB} MB
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center
                                 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-5 flex flex-col gap-4 overflow-y-auto flex-1">

                        {/* Uploaded-file chip */}
                        {hasFile && (
                            <div className={`flex items-center gap-3 p-3 rounded-xl border ${pal.tag}`}>
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${pal.tag} border`}>
                                    {['jpg', 'jpeg', 'png', 'webp'].includes(ext)
                                        ? <FileImage className="w-4 h-4" />
                                        : <FileText className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold truncate">{fileInfo?.name || fileUrl.split('/').pop()}</p>
                                    {fileInfo && <p className="text-xs text-gray-400 mt-0.5">{fmtSize(fileInfo.size)} · {ext.toUpperCase()}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setViewerUrl(fileUrl)}
                                    className="p-1.5 rounded-lg hover:bg-black/5 text-gray-400 hover:text-gray-700 transition-colors"
                                    title={t('UploadRequiredDocuments_Table_Button_View')}
                                >
                                    <Eye className="w-3.5 h-3.5" />
                                </button>
                                {onDelete && (
                                    <button
                                        type="button"
                                        onClick={() => setShowDeleteConfirm(true)}
                                        disabled={deleting}
                                        className={`p-1.5 rounded-lg transition-colors hover:bg-red-50 text-gray-400 hover:text-red-500
                                            ${deleting ? 'opacity-50 cursor-wait' : ''}`}
                                        title={t('Candidate_UploadDocument_DeleteConfirm_Title')}
                                    >
                                        {deleting
                                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            : <Trash2 className="w-3.5 h-3.5" />}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Drop zone */}
                        <div
                            onDragOver={(e) => { e.preventDefault(); if (!uploading) setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            onClick={() => !uploading && fileRef.current?.click()}
                            className={`rounded-2xl border-2 border-dashed p-7 flex flex-col items-center gap-3 cursor-pointer
                              transition-all select-none
                              ${dragOver ? 'border-blue-400 bg-blue-50' : ''}
                              ${!dragOver ? 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100/70' : ''}
                              ${uploading ? 'cursor-wait' : ''}`}
                        >
                            <input
                                ref={fileRef}
                                type="file"
                                accept={doc.acceptedTypes.join(',')}
                                className="hidden"
                                onChange={(e) => { const f = e.target.files[0]; if (f) handleFile(f); e.target.value = ''; }}
                            />

                            {uploading ? (
                                <>
                                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                                    <p className="text-sm font-semibold text-gray-500">{t('Candidate_UploadDocument_DropZone_Uploading')}</p>
                                </>
                            ) : dragOver ? (
                                <>
                                    <CloudUpload className="w-10 h-10 text-blue-500 animate-bounce" />
                                    <p className="text-sm font-bold text-blue-500">{t('Candidate_UploadDocument_DropZone_Drop')}</p>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                                        <Upload className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm text-gray-500">
                                            <span className="text-blue-500 font-bold">{t('Candidate_UploadDocument_DropZone_ClickToBrowse')}</span>{' '}
                                            {t('Candidate_UploadDocument_DropZone_DragAndDrop')}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {hasFile ? t('Candidate_UploadDocument_DropZone_ReplaceHint') : t('Candidate_UploadDocument_DropZone_UploadHint')}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Upload progress */}
                        {uploading && (
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-gray-400">{t('Candidate_UploadDocument_Progress_Uploading')}</span>
                                    <span className="text-blue-500 font-bold">{progress}%</span>
                                </div>
                                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-linear-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-150"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* File / upload errors */}
                        {(upErr || errs.file) && (
                            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                <p className="text-xs text-red-600">{upErr || errs.file}</p>
                            </div>
                        )}

                        {/* Meta fields (doc number / issue date) */}
                        {(doc.showDocNo || doc.showIssueDate) && (
                            <div className={`grid gap-3 ${doc.showDocNo && doc.showIssueDate ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {doc.showDocNo && (
                                    <div>
                                        <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                            <Hash className="w-3 h-3" />
                                            {doc.docNoLabel}
                                            {doc.isRequired && <span className="text-red-500">*</span>}
                                        </label>
                                        <input
                                            type="text"
                                            value={docNo}
                                            maxLength={doc.docNoMaxLength || 50}
                                            placeholder={`Enter ${doc.docNoLabel?.toLowerCase()}`}
                                            onChange={(e) => { setTouched((p) => ({ ...p, docNo: true })); setDocNo(e.target.value); }}
                                            onBlur={() => setTouched((p) => ({ ...p, docNo: true }))}
                                            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-gray-800
                                                placeholder-gray-300 outline-none transition-all
                                                ${errs.docNo
                                                    ? 'border-red-400 bg-red-50'
                                                    : 'border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100'}`}
                                        />
                                        {errs.docNo && (
                                            <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3" />{errs.docNo}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {doc.showIssueDate && (
                                    <div>
                                        <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                            <Calendar className="w-3 h-3" />
                                            {doc.issueDateLabel}
                                            {doc.isRequired && <span className="text-red-500">*</span>}
                                        </label>
                                        <InputDate
                                            name="issueDate"
                                            value={issDate}
                                            maxDate="past"
                                            required={doc.isRequired}
                                            forceShowError={touched.issDate && !issDate && doc.isRequired}
                                            onChange={(val) => {
                                                setTouched((p) => ({ ...p, issDate: true }));
                                                setIssDate(val);
                                            }}
                                            onBlur={() => setTouched((p) => ({ ...p, issDate: true }))}
                                            inputClassName={`rounded-xl text-sm ${errs.issDate ? 'border-red-400 bg-red-50' : ''}`}
                                            validators={doc.isRequired
                                                ? [(v) => (!v ? t('Candidate_UploadDocument_Validation_FieldRequired', { label: doc.issueDateLabel }) : null)]
                                                : []}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col gap-3 p-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                        {(saveErr || deleteErr) && (
                            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                <p className="text-xs text-red-600">{saveErr || deleteErr}</p>
                            </div>
                        )}
                        <div className="flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 text-sm font-semibold
                                     hover:bg-gray-50 transition-colors"
                            >
                                {t('Candidate_UploadDocument_Button_Cancel')}
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving || uploading}
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold text-white flex items-center gap-2 transition-all
                                    ${done ? 'bg-emerald-500' : ''}
                                    ${saving ? 'bg-gray-300 cursor-wait' : ''}
                                    ${!done && !saving ? 'bg-blue-500 hover:bg-blue-600' : ''}
                                    ${uploading ? 'opacity-50 cursor-wait' : ''}`}
                            >
                                {done ? <><Check className="w-4 h-4" />{t('Candidate_UploadDocument_Button_Saved')}</>
                                    : saving ? <><Loader2 className="w-4 h-4 animate-spin" />{t('Candidate_UploadDocument_Button_Saving')}</>
                                        : <><Save className="w-4 h-4" />{t('Candidate_UploadDocument_Button_Save')}</>}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delete confirmation */}
            <ConfirmBox
                show={showDeleteConfirm}
                type="warning"
                title={t('Candidate_UploadDocument_DeleteConfirm_Title')}
                message={t('Candidate_UploadDocument_DeleteConfirm_Message', { documentName: doc.documentName })}
                confirmText={t('Candidate_UploadDocument_DeleteConfirm_Confirm')}
                cancelText={t('Candidate_UploadDocument_DeleteConfirm_Cancel')}
                danger
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setShowDeleteConfirm(false)}
                onClose={() => setShowDeleteConfirm(false)}
            />
        </>
    );
}