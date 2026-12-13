import React, {useEffect, useRef, useState} from 'react';
import {
  X,
  FolderPlus,
  Upload,
  Smartphone,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  MessageCircle,
  HardDrive,
  CloudUpload,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useStoreLinks} from '../context/StoreLinksContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useCatalog} from '../context/CatalogContext';
import {
  DriveFileResult,
  createShareableDriveFolder,
  listAppDriveFiles,
  uploadFileToDrive,
} from '../services/googleDrive';
import {getAndroidAppUrl, getShareableUrl} from './ShareLinkButton';

interface AdminDriveLinksModalProps {
  open: boolean;
  onClose: () => void;
}

export const AdminDriveLinksModal: React.FC<AdminDriveLinksModalProps> = ({open, onClose}) => {
  const {isAdmin, hasDriveToken, getDriveAccessToken, signInAdmin} = useAuth();
  const {links, saveStoreLinks} = useStoreLinks();
  const {settings} = useSiteConfig();
  const {products, priceList, galleries} = useCatalog();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [driveUrl, setDriveUrl] = useState(links.driveUrl);
  const [driveFolderId, setDriveFolderId] = useState(links.driveFolderId);
  const [driveFolderName, setDriveFolderName] = useState(links.driveFolderName);
  const [androidApkUrl, setAndroidApkUrl] = useState(links.androidApkUrl);
  const [driveFiles, setDriveFiles] = useState<DriveFileResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'drive' | 'android' | 'msg' | null>(null);
  const [pendingAction, setPendingAction] = useState<
    | {type: 'create-folder'}
    | {type: 'overwrite-links'}
    | {type: 'save-android-backup'}
    | null
  >(null);

  useEffect(() => {
    if (open) {
      setDriveUrl(links.driveUrl);
      setDriveFolderId(links.driveFolderId);
      setDriveFolderName(links.driveFolderName);
      setAndroidApkUrl(links.androidApkUrl);
      setError(null);
      setSuccessMsg(null);
      setPendingAction(null);
    }
  }, [open, links]);

  useEffect(() => {
    const token = getDriveAccessToken();
    if (open && isAdmin && hasDriveToken && token) {
      void listAppDriveFiles(token).then(setDriveFiles);
    }
  }, [open, isAdmin, hasDriveToken, getDriveAccessToken]);

  if (!open || !isAdmin) return null;

  const ensureDriveToken = async (): Promise<string | null> => {
    const existing = getDriveAccessToken();
    if (existing) return existing;
    const ok = await signInAdmin();
    if (!ok) return null;
    return getDriveAccessToken();
  };

  const executeCreateFolder = async () => {
    setError(null);
    setSuccessMsg(null);
    setPendingAction(null);
    setBusy(true);
    try {
      const token = await ensureDriveToken();
      if (!token) {
        setError('Google Drive परवानगी मिळाली नाही. कृपया पुन्हा Google कनेक्ट करा.');
        return;
      }
      const folder = await createShareableDriveFolder(
        token,
        `${settings.brandName} - Android & Catalog`,
      );
      setDriveUrl(folder.webViewLink);
      setDriveFolderId(folder.id);
      setDriveFolderName(folder.name);

      await saveStoreLinks({
        driveUrl: folder.webViewLink,
        driveFolderId: folder.id,
        driveFolderName: folder.name,
        androidApkUrl,
      });

      const updatedFiles = await listAppDriveFiles(token);
      setDriveFiles(updatedFiles);
      setSuccessMsg('गुगल ड्राईव्ह फोल्डर व शेअर लिंक तयार करून सेव्ह झाली!');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google Drive लिंक तयार करताना अडचण आली.',
      );
    } finally {
      setBusy(false);
    }
  };

  const executeSaveAndroidBackupToDrive = async () => {
    setError(null);
    setSuccessMsg(null);
    setPendingAction(null);
    setBusy(true);
    try {
      const token = await ensureDriveToken();
      if (!token) {
        setError('Google Drive परवानगी मिळाली नाही. कृपया Sign in with Google वर क्लिक करा.');
        return;
      }

      let targetFolderId = driveFolderId;
      let targetFolderUrl = driveUrl;
      let targetFolderName = driveFolderName;

      if (!targetFolderId) {
        const folder = await createShareableDriveFolder(
          token,
          `${settings.brandName} - Android Backup`,
        );
        targetFolderId = folder.id;
        targetFolderUrl = folder.webViewLink;
        targetFolderName = folder.name;
        setDriveFolderId(folder.id);
        setDriveUrl(folder.webViewLink);
        setDriveFolderName(folder.name);
      }

      const backupPayload = {
        exportedAt: new Date().toISOString(),
        brandName: settings.brandName,
        androidAppUrl: androidApkUrl || getAndroidAppUrl(),
        websiteUrl: getShareableUrl(),
        contactPhone: settings.contactPhone,
        whatsappNumber: settings.whatsappNumber,
        productsCount: products.length,
        priceListCount: priceList.length,
        galleriesCount: galleries.length,
        products: products.map((p) => ({
          id: p.id,
          nameMr: p.nameMr,
          nameEn: p.nameEn,
          category: p.category,
          price: p.price,
          discountPrice: p.discountPrice,
          sizes: p.sizes,
          colours: p.colours,
          fabric: p.fabric,
          stock: p.stock,
        })),
        priceList,
        galleries,
      };

      const jsonBlob = new Blob([JSON.stringify(backupPayload, null, 2)], {
        type: 'application/json',
      });
      await uploadFileToDrive(
        token,
        jsonBlob,
        targetFolderId,
        `trendy-collection-android-backup-${new Date().toISOString().slice(0, 10)}.json`,
      );

      await saveStoreLinks({
        driveUrl: targetFolderUrl,
        driveFolderId: targetFolderId,
        driveFolderName: targetFolderName,
        androidApkUrl,
      });

      const updatedFiles = await listAppDriveFiles(token);
      setDriveFiles(updatedFiles);
      setSuccessMsg('अँड्रॉइड अ‍ॅप व संपूर्ण कॅटलॉग बॅकअप Google Drive वर सुरक्षित सेव्ह झाला!');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google Drive बॅकअप सेव्ह करताना अडचण आली.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRequestCreateFolder = () => {
    if (links.driveUrl) {
      setPendingAction({type: 'create-folder'});
    } else {
      void executeCreateFolder();
    }
  };

  const handleUploadFileToDrive = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const token = await ensureDriveToken();
      if (!token) {
        setError('Google Drive परवानगी आवश्यक आहे.');
        return;
      }
      const uploaded = await uploadFileToDrive(token, file, driveFolderId || undefined);
      const isApk = file.name.toLowerCase().endsWith('.apk');

      const nextDriveUrl = driveUrl || uploaded.webViewLink;
      const nextApkUrl = isApk ? uploaded.webViewLink : androidApkUrl;
      if (!driveUrl) setDriveUrl(uploaded.webViewLink);
      if (isApk) setAndroidApkUrl(uploaded.webViewLink);

      await saveStoreLinks({
        driveUrl: nextDriveUrl,
        driveFolderId,
        driveFolderName,
        androidApkUrl: nextApkUrl,
      });

      const updatedFiles = await listAppDriveFiles(token);
      setDriveFiles(updatedFiles);
      setSuccessMsg(
        isApk
          ? `अँड्रॉइड APK (${file.name}) Google Drive वर अपलोड होऊन लिंक सेव्ह झाली!`
          : `${file.name} Google Drive वर अपलोड होऊन शेअर लिंक तयार झाली!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'फाइल अपलोड करताना अडचण आली.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const executeSaveManualLinks = async () => {
    setError(null);
    setSuccessMsg(null);
    setPendingAction(null);

    const cleanDrive = driveUrl.trim();
    const cleanApk = androidApkUrl.trim();

    if (
      cleanDrive &&
      !/^https:\/\/(drive|docs)\.google\.com\//.test(cleanDrive)
    ) {
      setError('गुगल ड्राईव्ह लिंक https://drive.google.com/ किंवा https://docs.google.com/ ने सुरू असावी.');
      return;
    }

    if (cleanApk && !/^https:\/\//.test(cleanApk)) {
      setError('अँड्रॉइड APK लिंक https:// ने सुरू असावी.');
      return;
    }

    setBusy(true);
    try {
      await saveStoreLinks({
        driveUrl: cleanDrive,
        driveFolderId,
        driveFolderName,
        androidApkUrl: cleanApk,
      });
      setSuccessMsg('गुगल ड्राईव्ह व अँड्रॉइड लिंक वेबसाइटवर अपडेट झाल्या!');
    } catch {
      setError('लिंक सेव्ह करताना अडचण आली. फक्त अ‍ॅडमिन लॉगिन आवश्यक आहे.');
    } finally {
      setBusy(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (links.driveUrl && links.driveUrl !== driveUrl.trim()) ||
      (links.androidApkUrl && links.androidApkUrl !== androidApkUrl.trim())
    ) {
      setPendingAction({type: 'overwrite-links'});
    } else {
      void executeSaveManualLinks();
    }
  };

  const effectiveAndroidLink = androidApkUrl.trim() || getAndroidAppUrl();
  const autoPromoMsg =
    `नमस्कार! *${settings.brandName}* मध्ये तुमचे स्वागत आहे.\n` +
    `${settings.taglineMr}\n` +
    `संपर्क: ${settings.contactPhone}\n\n` +
    `🌐 वेबसाइट: ${getShareableUrl()}\n` +
    `📱 अँड्रॉइड अ‍ॅप लिंक: ${effectiveAndroidLink}` +
    (driveUrl.trim() ? `\n📁 गुगल ड्राईव्ह लिंक: ${driveUrl.trim()}` : '');

  const copyValue = async (val: string, key: 'drive' | 'android' | 'msg') => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // ignore
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-links-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-[#991B1B]" />
            <div>
              <h3 id="drive-links-title" className="font-display text-xl font-bold text-[#0B0B0D]">
                अँड्रॉइड व गुगल ड्राईव्ह सेटअप (Admin)
              </h3>
              <p className="text-xs text-[#5E584D]">
                Google Drive वर Android APK / डेटा सेव्ह करा आणि ग्राहकांना शेअर करा
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#5E584D] hover:bg-black/5 cursor-pointer"
            aria-label="बंद करा"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {pendingAction && (
            <div className="rounded-lg border border-[#C8A24B] bg-white p-4">
              <p className="text-xs font-semibold text-[#0B0B0D]">
                {pendingAction.type === 'create-folder'
                  ? 'तुमच्या आधीच्या Google Drive लिंकऐवजी नवीन शेअरेबल फोल्डर लिंक तयार करायची का?'
                  : pendingAction.type === 'save-android-backup'
                  ? 'तुमच्या Google Drive वर Android कॅटलॉग व स्टोअर बॅकअप फाइल सेव्ह करायची का?'
                  : 'वेबसाइटवर सेव्ह असलेल्या Google Drive / Android लिंक अपडेट करायच्या का?'}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    pendingAction.type === 'create-folder'
                      ? void executeCreateFolder()
                      : pendingAction.type === 'save-android-backup'
                      ? void executeSaveAndroidBackupToDrive()
                      : void executeSaveManualLinks()
                  }
                  className="rounded-md bg-[#0B0B0D] px-3.5 py-1.5 text-xs font-semibold text-[#E2C376] cursor-pointer"
                >
                  हो, पुढे जा
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className="rounded-md border border-[#E5E0D5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5E584D] cursor-pointer"
                >
                  रद्द करा
                </button>
              </div>
            </div>
          )}

          {/* Section 1: Google Drive Setup for Android */}
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7828]">
                १. अँड्रॉइडसाठी Google Drive सेव्ह सेटअप
              </p>
              {!hasDriveToken && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void ensureDriveToken()}
                  className="inline-flex items-center gap-2 rounded-md border border-[#DADCE0] bg-white px-3 py-1.5 text-xs font-medium text-[#1F1F1F] shadow-xs hover:bg-[#F8F9FA] cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>Sign in with Google (Drive)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setPendingAction({type: 'save-android-backup'})}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-3.5 py-2.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] disabled:opacity-60 cursor-pointer"
              >
                <CloudUpload className="h-4 w-4" />
                <span>{busy ? 'सेव्ह होत आहे...' : 'अँड्रॉइड बॅकअप Drive वर सेव्ह करा'}</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleRequestCreateFolder}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B0B0D] px-3.5 py-2.5 text-xs font-bold text-[#FDE047] disabled:opacity-60 cursor-pointer"
              >
                <FolderPlus className="h-4 w-4" />
                <span>नवीन Drive फोल्डर लिंक बनवा</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".apk,image/*,application/pdf"
              onChange={(e) => void handleUploadFileToDrive(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4 text-[#C8A24B]" />
              <span>अँड्रॉइड .APK फाइल किंवा फोटो Google Drive वर अपलोड करा</span>
            </button>

            {driveFiles.length > 0 && (
              <div className="border-t border-[#E5E0D5] pt-3">
                <p className="text-[11px] font-medium text-[#5E584D]">
                  तुमच्या Drive मधील अलीकडील फाइल्स (लिंक जोडण्यासाठी क्लिक करा):
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {driveFiles.slice(0, 6).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        if (f.name.toLowerCase().endsWith('.apk')) {
                          setAndroidApkUrl(f.webViewLink);
                        } else {
                          setDriveUrl(f.webViewLink);
                        }
                      }}
                      className="rounded border border-[#E5E0D5] bg-[#FAF9F6] px-2 py-1 text-[11px] text-[#0B0B0D] hover:border-[#C8A24B] cursor-pointer"
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3 rounded-xl border border-[#E5E0D5] bg-white p-4">
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                गुगल ड्राईव्ह शेअर लिंक (Google Drive URL)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="url"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs text-[#0B0B0D] focus:border-[#C8A24B] focus:outline-none"
                />
                {driveUrl && (
                  <button
                    type="button"
                    onClick={() => void copyValue(driveUrl, 'drive')}
                    className="rounded-md border border-[#E5E0D5] p-2 text-[#5E584D] hover:text-[#0B0B0D] cursor-pointer"
                    aria-label="Copy Drive link"
                  >
                    {copiedKey === 'drive' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#5E584D]">
                <Smartphone className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>अँड्रॉइड अ‍ॅप / APK लिंक</span>
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="url"
                  value={androidApkUrl}
                  onChange={(e) => setAndroidApkUrl(e.target.value)}
                  placeholder={getAndroidAppUrl()}
                  className="w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs text-[#0B0B0D] focus:border-[#C8A24B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void copyValue(effectiveAndroidLink, 'android')}
                  className="rounded-md border border-[#E5E0D5] p-2 text-[#5E584D] hover:text-[#0B0B0D] cursor-pointer"
                  aria-label="Copy Android link"
                >
                  {copiedKey === 'android' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-[#0B0B0D] py-2 text-xs font-semibold text-[#E2C376] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
            >
              लिंक वेबसाइटवर सेव्ह करा
            </button>
          </form>

          <div className="rounded-xl border border-[#E5E0D5] bg-white p-4">
            <p className="text-xs font-semibold text-[#0B0B0D]">
              ३. ग्राहकांसाठी रेडीमेड ऑटो-मेसेज (Drive + Android लिंकसह)
            </p>
            <div className="mt-2 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] p-3 text-xs whitespace-pre-line text-[#0B0B0D]">
              {autoPromoMsg}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(autoPromoMsg)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#C8A24B] px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#E2C376]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp वर शेअर करा</span>
              </a>
              <button
                type="button"
                onClick={() => void copyValue(autoPromoMsg, 'msg')}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-medium text-[#0B0B0D] cursor-pointer"
              >
                {copiedKey === 'msg' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'msg' ? 'मेसेज कॉपी झाला!' : 'ऑटो मेसेज कॉपी करा'}</span>
              </button>
              {driveUrl && (
                <a
                  href={driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-medium text-[#9A7828]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Drive उघडा</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
