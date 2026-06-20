import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Settings, 
  HelpCircle, 
  Cloud, 
  Database,
  RefreshCcw, 
  AlertCircle, 
  CheckCircle,
  ExternalLink,
  Lock
} from 'lucide-react';
import { extractSpreadsheetId, validateAccessToken } from '../lib/sheetsService';

interface SyncPanelProps {
  spreadsheetId: string;
  setSpreadsheetId: (id: string) => void;
  accessToken: string;
  setAccessToken: (token: string) => void;
  onSyncPush: () => Promise<void>;
  onSyncFetch: () => Promise<void>;
  isSyncing: boolean;
}

export default function SyncPanel({
  spreadsheetId,
  setSpreadsheetId,
  accessToken,
  setAccessToken,
  onSyncPush,
  onSyncFetch,
  isSyncing
}: SyncPanelProps) {
  const [urlInput, setUrlInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info' | null; text: string }>({
    type: null,
    text: ''
  });
  const [showGuide, setShowGuide] = useState(false);

  // Parse direct spreadsheet ID on input changes
  useEffect(() => {
    setUrlInput(spreadsheetId ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit` : '');
  }, [spreadsheetId]);

  useEffect(() => {
    setTokenInput(accessToken || '');
    if (accessToken) {
      validateConnection(accessToken, spreadsheetId);
    } else {
      setIsConnected(false);
    }
  }, [accessToken, spreadsheetId]);

  const validateConnection = async (tokenToCheck: string, sheetId: string) => {
    if (!tokenToCheck) return;
    const isValid = await validateAccessToken(tokenToCheck);
    setIsConnected(isValid);
  };

  const handleApplyConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage({ type: 'info', text: 'Vérification du Token...' });

    const cleanId = extractSpreadsheetId(urlInput);
    if (!cleanId) {
      setStatusMessage({ type: 'error', text: 'ID de feuille de calcul Google Sheets invalide.' });
      return;
    }

    if (!tokenInput.trim()) {
      setStatusMessage({ type: 'error', text: 'Le jeton d\'accès Google OAuth est requis.' });
      return;
    }

    const isValid = await validateAccessToken(tokenInput.trim());
    if (isValid) {
      setSpreadsheetId(cleanId);
      setAccessToken(tokenInput.trim());
      setIsConnected(true);
      setStatusMessage({ 
        type: 'success', 
        text: 'Connexion établie ! Votre feuille de calcul est maintenant liée à l\'app.' 
      });
    } else {
      setIsConnected(false);
      setStatusMessage({ 
        type: 'error', 
        text: 'Le jeton Google OAuth est invalide ou a expiré. Veuillez en générer un nouveau.' 
      });
    }
  };

  const handleDisconnect = () => {
    setSpreadsheetId('');
    setAccessToken('');
    setUrlInput('');
    setTokenInput('');
    setIsConnected(false);
    setStatusMessage({ type: 'info', text: 'Déconnecté avec succès.' });
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col gap-5" id="sync-panel-component">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            Synchronisation Google Sheets
          </h2>
          <p className="text-xs text-slate-500">Configurez votre fichier pour enregistrer les commandes en direct</p>
        </div>

        <button 
          onClick={() => setShowGuide(!showGuide)}
          className="text-slate-400 hover:text-indigo-600 p-1.5 rounded-lg border border-transparent hover:border-slate-100 transition whitespace-nowrap cursor-pointer flex items-center gap-1 text-xs"
        >
          <HelpCircle className="w-4 h-4" />
          <span>{showGuide ? 'Masquer Guide' : 'Afficher Guide'}</span>
        </button>
      </div>

      {/* Guide Card helper */}
      {showGuide && (
        <div className="bg-slate-50 text-slate-600 text-xs p-4 rounded-xl border border-slate-200/80 leading-relaxed flex flex-col gap-2.5 shadow-inner">
          <p className="font-bold text-slate-800">🚀 Comment lier votre Google Sheet en 3 étapes :</p>
          <ol className="list-decimal list-inside space-y-1.5 pl-1.5 text-slate-600">
            <li>Créez une nouvelle feuille de calcul sur <a href="https://sheets.new" target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-bold hover:underline inline-flex items-center gap-0.5">Google Sheets <ExternalLink className="w-2.5 h-2.5"/></a>.</li>
            <li>Copiez l'URL de votre Google Sheet depuis la barre d'adresse et collez-la dans le champ ci-dessous.</li>
            <li>Inscrivez ou collez votre jeton de sécurité Google OAuth. Pour la sécurité, le jeton est stocké temporairement dans la mémoire vive de l'application client.</li>
          </ol>
          <p className="text-[11px] text-slate-400 italic">💡 L'application créera automatiquement les colonnes nécessaires (Nom, Téléphone, Produit, Statut, etc.) lors de la première synchronisation.</p>
        </div>
      )}

      {/* Connection state banners */}
      {isConnected ? (
        <div className="bg-emerald-50 text-emerald-800 text-xs py-3.5 px-4 rounded-xl border border-emerald-100 flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <p className="font-bold flex items-center gap-1 text-emerald-900">
                Liaison Active Google Sheets
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">Fichier: ...{spreadsheetId.substring(0, 8)}... (Sheet1)</p>
            </div>
          </div>
          <button 
            onClick={handleDisconnect}
            className="text-[10px] bg-white border border-emerald-200 text-emerald-800 px-2 py-1 rounded-md hover:bg-emerald-100 transition font-bold"
          >
            Déconnecter
          </button>
        </div>
      ) : (
        <div className="bg-amber-50 text-amber-800 text-xs py-3.5 px-4 rounded-xl border border-amber-100 flex items-center gap-2.5">
          <Database className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-amber-900">Mode Local Uniquement (Hors-ligne)</p>
            <p className="text-[10px] text-amber-600">Les données sont sauvegardées localement. Connectez-vous à Google pour lier votre fichier de vente.</p>
          </div>
        </div>
      )}

      {/* Sync configuration forms */}
      {!isConnected && (
        <form onSubmit={handleApplyConfig} className="flex flex-col gap-3.5 bg-slate-50/50 p-4 rounded-xl border border-slate-200/60">
          {/* Link URL input */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
              Lien de la feuille Google Sheets
            </label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/your-id-here/edit"
              className="w-full text-xs border border-slate-200 bg-white outline-none focus:border-indigo-500 rounded-lg px-3 py-2 transition"
            />
          </div>

          {/* Oauth Token manual input */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" /> Jeton d'accès (Google Access Token)
            </label>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Saisissez ou collez votre token OAuth"
              className="w-full text-xs font-mono border border-slate-200 bg-white outline-none focus:border-indigo-500 rounded-lg px-3 py-2 transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold py-2 px-3 rounded-lg hover:shadow transition-all text-center cursor-pointer"
          >
            Vérifier et lier la feuille
          </button>
        </form>
      )}

      {/* Feedback messaging */}
      {statusMessage.text && (
        <div className={`text-xs p-3 rounded-lg border flex items-center gap-2 ${
          statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-850 border-emerald-100' :
          statusMessage.type === 'error' ? 'bg-rose-50 text-rose-850 border-rose-100' :
          'bg-slate-50 text-slate-800 border-slate-100'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Sync Actions push & pull */}
      {isConnected && (
        <div className="grid grid-cols-2 gap-3" id="sync-buttons-row">
          <button
            type="button"
            disabled={isSyncing}
            onClick={onSyncFetch}
            className="border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-bold rounded-xl py-2 px-3 text-xs shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCcw className={`w-3.5 h-3.5 text-slate-500 ${isSyncing ? 'animate-spin' : ''}`} />
            Importer depuis Sheets
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={onSyncPush}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl py-2 px-3 text-xs shadow-md hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Cloud className={`w-4 h-4 ${isSyncing ? 'animate-bounce' : ''}`} />
            Exporter vers Sheets
          </button>
        </div>
      )}
    </div>
  );
}
