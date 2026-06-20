import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Edit2, 
  MapPin, 
  Phone, 
  Eye, 
  CornerDownLeft, 
  Filter, 
  Check, 
  X,
  MessageSquare
} from 'lucide-react';
import { ConfirmationStatus, DeliveryStatus, Order } from '../types';

interface OrderTableProps {
  orders: Order[];
  onUpdateOrderStatus: (id: string, field: 'confirmationStatus' | 'deliveryStatus', value: any) => void;
  onUpdateComment: (id: string, value: string) => void;
  onDeleteOrder: (id: string) => void;
  onEditOrder: (order: Order) => void;
}

export default function OrderTable({ 
  orders, 
  onUpdateOrderStatus, 
  onUpdateComment, 
  onDeleteOrder,
  onEditOrder
}: OrderTableProps) {
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [confFilter, setConfFilter] = useState('All');
  const [delFilter, setDelFilter] = useState('All');

  // Gather unique cities for filters
  const cities = indexCities(orders);

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.clientName.toLowerCase().includes(search.toLowerCase()) ||
      order.phone.includes(search) ||
      order.productName.toLowerCase().includes(search.toLowerCase()) ||
      order.city.toLowerCase().includes(search.toLowerCase()) ||
      order.comment.toLowerCase().includes(search.toLowerCase());

    const matchesCity = cityFilter === 'All' || order.city === cityFilter;
    const matchesConf = confFilter === 'All' || order.confirmationStatus === confFilter;
    const matchesDel = delFilter === 'All' || order.deliveryStatus === delFilter;

    return matchesSearch && matchesCity && matchesConf && matchesDel;
  });

  function indexCities(orderList: Order[]) {
    const set = new Set<string>();
    orderList.forEach((o) => { if (o.city.trim()) set.add(o.city.trim()); });
    return Array.from(set).sort();
  }

  // Row conditional coloration according to user prompt:
  // "FIMA KATKON DELEVIRED KATKON KHDRA O FACH KATKON RETOUR OLA CANCELED KATKON 7AMRA"
  const getRowBgClass = (deliveryStatus: DeliveryStatus, confirmationStatus: ConfirmationStatus) => {
    if (deliveryStatus === 'Delivered') {
      return 'bg-emerald-50/80 hover:bg-emerald-100/60 border-emerald-100 text-slate-800'; // Green
    }
    if (deliveryStatus === 'Retour' || deliveryStatus === 'Canceled' || confirmationStatus === 'Canceled') {
      return 'bg-rose-50/80 hover:bg-rose-100/60 border-rose-100 text-slate-800'; // Red
    }
    return 'bg-white hover:bg-slate-50/80 border-slate-100 text-slate-800'; // Normal white
  };

  const getDeliveryBadgeStyle = (status: DeliveryStatus) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
      case 'Canceled':
        return 'bg-red-100 text-red-800 border-red-300 font-bold';
      case 'Retour':
        return 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
      default:
        return 'bg-purple-100 text-purple-800 border-purple-200 font-medium';
    }
  };

  const getConfirmationBadgeStyle = (status: ConfirmationStatus) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
      case 'Canceled':
        return 'bg-red-50 text-red-700 border-red-200 font-semibold';
      case 'Appel 1':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Appel 2':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Appel 3':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden" id="order-table-container">
      {/* Header section with search and filters */}
      <div className="p-4 bg-slate-50/60 border-b border-rose-100/40 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <span>📋 Liste des Commandes ({filteredOrders.length})</span>
            </h3>
            <p className="text-xs text-slate-500">Filtrage et modification directe comme sur Google Sheets</p>
          </div>

          {/* Table global search */}
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher client, téléphone, ville..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 outline-none border border-slate-201 hover:border-slate-300 focus:border-indigo-500 transition rounded-xl bg-white"
            />
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase mr-2">
            <Filter className="w-3.5 h-3.5" />
            Filtrer par :
          </div>

          {/* City filter */}
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none cursor-pointer hover:bg-slate-50 transition"
          >
            <option value="All">Toutes les Villes</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>

          {/* Confirmation Filter */}
          <select
            value={confFilter}
            onChange={(e) => setConfFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none cursor-pointer hover:bg-slate-50 transition"
          >
            <option value="All">Confirmation (Tous)</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Canceled">Canceled</option>
            <option value="Appel 1">Appel 1</option>
            <option value="Appel 2">Appel 2</option>
            <option value="Appel 3">Appel 3</option>
          </select>

          {/* Delivery Filter */}
          <select
            value={delFilter}
            onChange={(e) => setDelFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none cursor-pointer hover:bg-slate-50 transition"
          >
            <option value="All">Livraison (Tous)</option>
            <option value="Pending">En cours (Pending)</option>
            <option value="Delivered">Exécutées (Delivered)</option>
            <option value="Canceled">Annulées (Canceled)</option>
            <option value="Retour">Retours (Retour)</option>
          </select>

          {(search || cityFilter !== 'All' || confFilter !== 'All' || delFilter !== 'All') && (
            <button
              onClick={() => {
                setSearch('');
                setCityFilter('All');
                setConfFilter('All');
                setDelFilter('All');
              }}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold underline underline-offset-2 ml-auto cursor-pointer"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Main spreadsheet content */}
      <div className="overflow-x-auto w-full">
        <table className="w-full border-collapse text-left text-xs min-w-[900px]">
          <thead>
            <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold">
              <th className="px-4 py-3 min-w-[120px]">CLIENT (SMIT)</th>
              <th className="px-3 py-3 min-w-[110px]">TÉLÉPHONE (NMRA)</th>
              <th className="px-3 py-3 min-w-[140px]">PRODUIT (SMIT)</th>
              <th className="px-3 py-3 min-w-[80px]">PRIX (TAMAN)</th>
              <th className="px-3 py-3 min-w-[100px]">VILLE (MDINA)</th>
              <th className="px-3 py-3 min-w-[130px]">CONFIRMATION</th>
              <th className="px-3 py-3 min-w-[200px]">COMMENTAIRE</th>
              <th className="px-3 py-3 min-w-[130px]">LIVRAISON</th>
              <th className="px-4 py-3 text-center min-w-[90px]">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-slate-400 font-medium">
                  Aucune commande correspondante trouvée. Utilisez le formulaire pour en ajouter.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const rowBg = getRowBgClass(order.deliveryStatus, order.confirmationStatus);
                return (
                  <tr key={order.id} className={`transition-all border-b ${rowBg}`}>
                    {/* Client Name */}
                    <td className="px-4 py-3 font-semibold text-slate-900 group-hover:text-black">
                      <div className="flex flex-col">
                        <span>{order.clientName}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Phone Number */}
                    <td className="px-3 py-3 font-mono whitespace-nowrap">
                      <a href={`tel:${order.phone}`} className="flex items-center gap-1 hover:underline text-indigo-600/90 font-semibold">
                        <Phone className="w-3 h-3 flex-shrink-0" />
                        {order.phone}
                      </a>
                    </td>

                    {/* Product Name */}
                    <td className="px-3 py-3 max-w-[150px] truncate" title={order.productName}>
                      {order.productName}
                    </td>

                    {/* Price */}
                    <td className="px-3 py-3 font-bold text-slate-900 font-mono">
                      {order.price.toLocaleString()} DH
                    </td>

                    {/* City (Mdina) */}
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium text-[11px] border border-slate-200">
                        <MapPin className="w-2.5 h-2.5 text-slate-500" />
                        {order.city}
                      </span>
                    </td>

                    {/* Confirmation selector */}
                    <td className="px-3 py-3">
                      <select
                        value={order.confirmationStatus}
                        onChange={(e) => onUpdateOrderStatus(order.id, 'confirmationStatus', e.target.value as ConfirmationStatus)}
                        className={`text-[11px] rounded-lg border outline-none px-2 py-1 cursor-pointer transition w-full ${getConfirmationBadgeStyle(order.confirmationStatus)}`}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Canceled">Canceled</option>
                        <option value="Appel 1">Appel 1</option>
                        <option value="Appel 2">Appel 2</option>
                        <option value="Appel 3">Appel 3</option>
                      </select>
                    </td>

                    {/* Comment box inline editable */}
                    <td className="px-3 py-3 relative">
                      <div className="flex items-center bg-white/70 rounded-lg border border-slate-200 px-2 py-0.5 focus-within:border-indigo-400 transition-all">
                        <MessageSquare className="w-3 h-3 text-slate-400 mr-1.5 flex-shrink-0" />
                        <input
                          type="text"
                          value={order.comment}
                          onChange={(e) => onUpdateComment(order.id, e.target.value)}
                          placeholder="Ajouter commentaire..."
                          className="w-full bg-transparent border-none outline-none text-xs text-slate-700 placeholder-slate-400 py-0.5 text-ellipsis"
                        />
                      </div>
                    </td>

                    {/* Delivery Status selector */}
                    <td className="px-3 py-3">
                      <select
                        value={order.deliveryStatus}
                        onChange={(e) => onUpdateOrderStatus(order.id, 'deliveryStatus', e.target.value as DeliveryStatus)}
                        className={`text-[11.5px] rounded-lg border outline-none px-2.5 py-1.5 cursor-pointer transition w-full ${getDeliveryBadgeStyle(order.deliveryStatus)}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Canceled">Canceled</option>
                        <option value="Retour">Retour</option>
                      </select>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEditOrder(order)}
                          className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded transition cursor-pointer"
                          title="Modifier détails complets"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Voulez-vous vraiment supprimer la commande de ${order.clientName} ?`)) {
                              onDeleteOrder(order.id);
                            }
                          }}
                          className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                          title="Supprimer la commande"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer statistics segment */}
      <div className="bg-slate-50 p-3 border-t border-slate-200 flex items-center justify-between text-slate-500 text-[11px] font-semibold">
        <span>Affichage de {filteredOrders.length} sur {orders.length} commandes enregistrées</span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-100 rounded border border-emerald-300"></span> Livré (Verre)</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-rose-100 rounded border border-rose-300"></span> Retour / Annulé (Rouge)</span>
        </span>
      </div>
    </div>
  );
}
