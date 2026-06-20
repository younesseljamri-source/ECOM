import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  HelpCircle, 
  PlusSquare, 
  ChevronRight, 
  Calendar, 
  TrendingUp,
  Download,
  Upload,
  User,
  ShoppingBag,
  DollarSign,
  Phone,
  MapPin,
  MessageSquare,
  AlertCircle,
  X,
  FileDown,
  CheckCircle
} from 'lucide-react';
import { ConfirmationStatus, DeliveryStatus, Order, CODMetrics } from './types';
import StatsPanel from './components/StatsPanel';
import OrderForm from './components/OrderForm';
import OrderTable from './components/OrderTable';
import SyncPanel from './components/SyncPanel';
import { exportOrdersToSheets, importOrdersFromSheets } from './lib/sheetsService';

// Seed mock products and entries to help new users understand the color rules instantly
const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: 'ord_morocco_1',
    clientName: 'Fatima-Zahra El Alami',
    phone: '0661234567',
    productName: 'Robot Aspirateur Pro',
    price: 490,
    city: 'Casablanca',
    confirmationStatus: 'Confirmed',
    comment: 'Livraison l-dar f khellat sbah ssi ali',
    deliveryStatus: 'Delivered', // Green background
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'ord_morocco_2',
    clientName: 'Youssef Benjelloun',
    phone: '0652876543',
    productName: 'Diffuseur Huiles Essentielles',
    price: 180,
    city: 'Marrakech',
    confirmationStatus: 'Confirmed',
    comment: 'Appeler avant livraison 1h',
    deliveryStatus: 'Pending', // Normal background
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'ord_morocco_3',
    clientName: 'Amina El Mansouri',
    phone: '0702334455',
    productName: 'Mini Projecteur HD 1080p',
    price: 650,
    city: 'Tanger',
    confirmationStatus: 'Appel 1',
    comment: 'A rappeler à 18h00',
    deliveryStatus: 'Pending', // Normal background
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'ord_morocco_4',
    clientName: 'Karim Ait Bella',
    phone: '0611442299',
    productName: 'Brosse Lissante Ionique',
    price: 320,
    city: 'Fès',
    confirmationStatus: 'Canceled',
    comment: 'Refus de confirmation - trop cher pour lui',
    deliveryStatus: 'Canceled', // Red background
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'ord_morocco_5',
    clientName: 'Soukaina Berrada',
    phone: '0663456789',
    productName: 'Montre Bluetooth Series 9',
    price: 290,
    city: 'Rabat',
    confirmationStatus: 'Confirmed',
    comment: 'Sera à Rabat mardiyyine hda carrefour',
    deliveryStatus: 'Retour', // Red background
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()
  }
];

export default function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [spreadsheetId, setSpreadsheetId] = useState<string>('');
  const [accessToken, setAccessToken] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [showNotification, setShowNotification] = useState<{ type: 'success' | 'error' | null; text: string }>({
    type: null,
    text: ''
  });

  // Load orders on startup
  useEffect(() => {
    const savedOrders = localStorage.getItem('moroccan_cod_orders');
    const savedSheetId = localStorage.getItem('moroccan_cod_sheet_id');
    const savedToken = localStorage.getItem('moroccan_cod_access_token');

    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        setOrders(INITIAL_MOCK_ORDERS);
      }
    } else {
      setOrders(INITIAL_MOCK_ORDERS);
    }

    if (savedSheetId) setSpreadsheetId(savedSheetId);
    if (savedToken) setAccessToken(savedToken);
  }, []);

  // Save config settings when items update
  const handleSetSpreadsheetId = (id: string) => {
    setSpreadsheetId(id);
    if (id) {
      localStorage.setItem('moroccan_cod_sheet_id', id);
    } else {
      localStorage.removeItem('moroccan_cod_sheet_id');
    }
  };

  const handleSetAccessToken = (token: string) => {
    setAccessToken(token);
    if (token) {
      localStorage.setItem('moroccan_cod_access_token', token);
    } else {
      localStorage.removeItem('moroccan_cod_access_token');
    }
  };

  // Helper to persist the active orders locally
  const saveOrdersLocally = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('moroccan_cod_orders', JSON.stringify(newOrders));
  };

  // Trigger Notifications easily
  const triggerNotification = (type: 'success' | 'error', text: string) => {
    setShowNotification({ type, text });
    setTimeout(() => {
      setShowNotification({ type: null, text: '' });
    }, 5000);
  };

  // Add new order
  const handleAddOrder = (newOrderData: Omit<Order, 'id' | 'createdAt'>) => {
    const freshOrder: Order = {
      ...newOrderData,
      id: `order_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    const updated = [freshOrder, ...orders];
    saveOrdersLocally(updated);
    triggerNotification('success', `La commande pour ${newOrderData.clientName} a été enregistrée de manière sécurisée.`);

    // If auto-sync with active Google Sheets is enabled
    if (spreadsheetId && accessToken) {
      triggerNotification('success', "Enregistrement local réussi. Synchronisation avec Google Sheets en tâche de fond...");
      executePush(updated);
    }
  };

  // Update status directly from order grid dropdowns
  const handleUpdateOrderStatus = (
    id: string, 
    field: 'confirmationStatus' | 'deliveryStatus', 
    value: any
  ) => {
    const updated = orders.map((o) => {
      if (o.id === id) {
        const item = { ...o, [field]: value };
        // Sync default cascade: if confirmation is set to Cancelled, delivery status automatically changes to Cancelled
        if (field === 'confirmationStatus' && value === 'Canceled') {
          item.deliveryStatus = 'Canceled';
        }
        return item;
      }
      return o;
    });
    saveOrdersLocally(updated);

    if (spreadsheetId && accessToken) {
      executePush(updated);
    }
  };

  // Update comment directly from order raw text inside sheet
  const handleUpdateComment = (id: string, value: string) => {
    const updated = orders.map((o) => (o.id === id ? { ...o, comment: value } : o));
    // Quiet save locally without trigger pops every character typed
    setOrders(updated);
    localStorage.setItem('moroccan_cod_orders', JSON.stringify(updated));
  };

  // Full detail updates (Edit Modal submission)
  const handleSaveEditedOrder = (updatedOrder: Order) => {
    const updated = orders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
    saveOrdersLocally(updated);
    setEditingOrder(null);
    triggerNotification('success', `Commande de ${updatedOrder.clientName} modifiée.`);

    if (spreadsheetId && accessToken) {
      executePush(updated);
    }
  };

  // Delete Order row
  const handleDeleteOrder = (id: string) => {
    const updated = orders.filter((o) => o.id !== id);
    saveOrdersLocally(updated);
    triggerNotification('success', 'La commande a été supprimée définitivement.');

    if (spreadsheetId && accessToken) {
      executePush(updated);
    }
  };

  // Google Sync Actions: EXPORT PUSH
  const executePush = async (currentOrders: Order[] = orders) => {
    if (!spreadsheetId || !accessToken) return;
    setIsSyncing(true);
    const result = await exportOrdersToSheets(spreadsheetId, accessToken, currentOrders);
    setIsSyncing(false);

    if (result.success) {
      triggerNotification('success', result.message);
    } else {
      triggerNotification('error', result.message);
    }
  };

  const handleSyncPush = async () => {
    const yes = window.confirm(`Exporter ${orders.length} commandes et écraser le contenu de Sheet1 dans Google Sheets ?`);
    if (!yes) return;
    await executePush();
  };

  // Google Sync Actions: IMPORT PULL
  const handleSyncFetch = async () => {
    if (!spreadsheetId || !accessToken) return;
    const yes = window.confirm("Importer les commandes depuis Google Sheets ? Cela mettra à jour votre tableau de bord local.");
    if (!yes) return;

    setIsSyncing(true);
    const result = await importOrdersFromSheets(spreadsheetId, accessToken);
    setIsSyncing(false);

    if (result.success && result.data) {
      saveOrdersLocally(result.data);
      triggerNotification('success', result.message);
    } else {
      triggerNotification('error', result.message);
    }
  };

  // Local backup downloads in standard Excel-CSV format
  const handleExportCSV = () => {
    try {
      const headers = ['ID', 'Nom Client', 'Telephone', 'Produit', 'Prix (DH)', 'Ville', 'Statut Confirmation', 'Commentaire', 'Statut Livraison', 'Date'];
      const rows = orders.map(o => [
        o.id,
        `"${o.clientName.replace(/"/g, '""')}"`,
        `"${o.phone}"`,
        `"${o.productName.replace(/"/g, '""')}"`,
        o.price,
        `"${o.city}"`,
        `"${o.confirmationStatus}"`,
        `"${o.comment.replace(/"/g, '""')}"`,
        `"${o.deliveryStatus}"`,
        o.createdAt
      ]);

      const csvContent = "data:text/csv;charset=utf-8,\ufeff" 
        + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Morocco_COD_Sheet_${new Date().toISOString().substring(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerNotification('success', 'Fichier Excel-CSV téléversé avec succès !');
    } catch (e: any) {
      triggerNotification('error', `Échec de l'exportation: ${e.message}`);
    }
  };

  // Calculate live core COD metrics dynamically
  const calculateMetrics = (): CODMetrics => {
    const total = orders.length;

    const confirmed = orders.filter((o) => o.confirmationStatus === 'Confirmed').length;
    const canceled = orders.filter((o) => o.confirmationStatus === 'Canceled').length;
    const a1 = orders.filter((o) => o.confirmationStatus === 'Appel 1').length;
    const a2 = orders.filter((o) => o.confirmationStatus === 'Appel 2').length;
    const a3 = orders.filter((o) => o.confirmationStatus === 'Appel 3').length;

    const delivered = orders.filter((o) => o.deliveryStatus === 'Delivered').length;
    const delCanceled = orders.filter((o) => o.deliveryStatus === 'Canceled').length;
    const retour = orders.filter((o) => o.deliveryStatus === 'Retour').length;
    const pending = orders.filter((o) => o.deliveryStatus === 'Pending').length;

    // Delivery Total sum representing finalized attempts
    const deliveryTotal = delivered + delCanceled + retour;

    // Confirmation Rate = Confirmed / Total * 100
    const confirmationRate = total > 0 ? (confirmed / total) * 100 : 0;

    // Delivery Rate = Delivered / Confirmed * 100 (Since you can only deliver confirmed orders in COD!)
    const deliveryRate = confirmed > 0 ? (delivered / confirmed) * 100 : 0;

    // Revenue tracking sums
    const totalRevenue = orders
      .filter((o) => o.deliveryStatus === 'Delivered')
      .reduce((sum, o) => sum + o.price, 0);

    const potentialRevenue = orders
      .filter((o) => o.confirmationStatus === 'Confirmed')
      .reduce((sum, o) => sum + o.price, 0);

    return {
      totalOrders: total,
      confirmedCount: confirmed,
      canceledCount: canceled,
      appel1Count: a1,
      appel2Count: a2,
      appel3Count: a3,
      
      deliveryTotal,
      deliveredCount: delivered,
      deliveryCanceledCount: delCanceled,
      retourCount: retour,
      pendingCount: pending,

      confirmationRate,
      deliveryRate,
      totalRevenue,
      potentialRevenue
    };
  };

  const metrics = calculateMetrics();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 leading-normal">
      {/* Alert Banner / Toast Notification overlay */}
      {showNotification.text && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <div className={`p-4 rounded-xl shadow-xl flex items-center gap-2.5 text-xs text-white ${
            showNotification.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}>
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold">{showNotification.text}</span>
          </div>
        </div>
      )}

      {/* Main Top Header Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200">
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 font-display">
                Gestion COD - Confirmation & Livraison
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                Intégration Google Sheets pour e-commerce marocain • {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* CSV Backup download */}
            <button
              onClick={handleExportCSV}
              className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer border border-indigo-200/50"
              title="Télécharger une copie de sauvegarde au format Excel"
            >
              <FileDown className="w-4 h-4" />
              <span>Exporter Excel (CSV)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Primary Dashboard Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        
        {/* Banner with warning and tips */}
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-cyan-500/10 border border-emerald-200/50 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
          <div className="flex items-start gap-2.5">
            <TrendingUp className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-emerald-990">💡 Astuce de vente (Taux de Confirmation)</p>
              <p className="text-[11px] text-slate-600">Filtrez par "Appel 1" ou "Appel 2" pour identifier rapidement les clients à recontacter dans la journée. Vos statistiques recalculent instantanément sur 100%.</p>
            </div>
          </div>
        </div>

        {/* Outer Bento Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT AREA: Stats and Sync panel (Total width: 4 cells) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* The visual metrics circles */}
            <StatsPanel metrics={metrics} />

            {/* Google Sheets syncing configs */}
            <SyncPanel 
              spreadsheetId={spreadsheetId}
              setSpreadsheetId={handleSetSpreadsheetId}
              accessToken={accessToken}
              setAccessToken={handleSetAccessToken}
              onSyncPush={handleSyncPush}
              onSyncFetch={handleSyncFetch}
              isSyncing={isSyncing}
            />
          </div>

          {/* RIGHT AREA: Form and Table spreadsheets (Total width: 8 cells) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* The add order block */}
            <OrderForm onAddOrder={handleAddOrder} />

            {/* The datatable spreadsheet screen view */}
            <OrderTable 
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onUpdateComment={handleUpdateComment}
              onDeleteOrder={handleDeleteOrder}
              onEditOrder={setEditingOrder}
            />

          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-medium">Gestion COD • Confirmation & Livraison Google Sheets Integration</p>
          <p className="text-[10px] text-slate-400/80 mt-1">Garder le contrôle total sur votre chiffre d'affaires, vos confirmation rates et l'expédition de colis.</p>
        </div>
      </footer>

      {/* FULL RECORD DETAILED EDIT MODAL ROW ATTEMPT */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <span>✏️ Modifier la Commande</span>
              </h3>
              <button 
                onClick={() => setEditingOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveEditedOrder(editingOrder);
              }}
              className="flex flex-col gap-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                {/* Client Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Nom Client (Smit Client)</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.clientName}
                    onChange={(e) => setEditingOrder({ ...editingOrder, clientName: e.target.value })}
                    className="border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>

                {/* Telephone */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Téléphone (Nmra)</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.phone}
                    onChange={(e) => setEditingOrder({ ...editingOrder, phone: e.target.value })}
                    className="border border-slate-200 rounded-lg p-2 text-xs font-mono outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Product Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Produit (Smit Product)</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.productName}
                    onChange={(e) => setEditingOrder({ ...editingOrder, productName: e.target.value })}
                    className="border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>

                {/* Price */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Prix (Taman - DH)</label>
                  <input
                    type="number"
                    required
                    value={editingOrder.price}
                    onChange={(e) => setEditingOrder({ ...editingOrder, price: Number(e.target.value) })}
                    className="border border-slate-200 rounded-lg p-2 text-xs font-mono outline-none focus:border-indigo-500 bg-slate-50"
                  />
                </div>
              </div>

              {/* City */}
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-600">Ville (Mdina)</label>
                <input
                  type="text"
                  required
                  value={editingOrder.city}
                  onChange={(e) => setEditingOrder({ ...editingOrder, city: e.target.value })}
                  className="border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-500 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Confirmation Status */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Confirmation</label>
                  <select
                    value={editingOrder.confirmationStatus}
                    onChange={(e) => {
                      const val = e.target.value as ConfirmationStatus;
                      setEditingOrder({ 
                        ...editingOrder, 
                        confirmationStatus: val,
                        // auto-cascade cancels
                        deliveryStatus: val === 'Canceled' ? 'Canceled' : editingOrder.deliveryStatus
                      });
                    }}
                    className="border border-slate-200 rounded-lg p-2 text-xs bg-white cursor-pointer outline-none focus:border-indigo-500"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Canceled">Canceled</option>
                    <option value="Appel 1">Appel 1</option>
                    <option value="Appel 2">Appel 2</option>
                    <option value="Appel 3">Appel 3</option>
                  </select>
                </div>

                {/* Delivery Status */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Livraison</label>
                  <select
                    value={editingOrder.deliveryStatus}
                    onChange={(e) => setEditingOrder({ ...editingOrder, deliveryStatus: e.target.value as DeliveryStatus })}
                    className="border border-slate-200 rounded-lg p-2 text-xs bg-white cursor-pointer outline-none focus:border-indigo-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Canceled">Canceled</option>
                    <option value="Retour">Retour</option>
                  </select>
                </div>
              </div>

              {/* Comment text */}
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-600">Commentaire</label>
                <textarea
                  value={editingOrder.comment}
                  onChange={(e) => setEditingOrder({ ...editingOrder, comment: e.target.value })}
                  rows={2}
                  className="border border-slate-200 rounded-lg p-2 text-xs outline-none focus:border-indigo-500 bg-slate-50 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer text-slate-600 font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer font-bold hover:shadow-md transition"
                >
                  Sauvegarder les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
