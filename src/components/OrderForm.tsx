import React, { useState } from 'react';
import { PlusCircle, Search, MapPin, Phone, ShoppingBag, DollarSign, User, AlertCircle } from 'lucide-react';
import { ConfirmationStatus, DeliveryStatus, Order } from '../types';

interface OrderFormProps {
  onAddOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void;
}

const MOROCCAN_CITIES = [
  'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 
  'Oujda', 'Kénitra', 'Tétouan', 'Safi', 'Temara', 'Salé', 'Mohammedia', 
  'Nador', 'El Jadida', 'Béni Mellal', 'Taza', 'Khemisset', 'Laâyoune'
];

export default function OrderForm({ onAddOrder }: OrderFormProps) {
  const [clientName, setClientName] = useState('');
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmationStatus, setConfirmationStatus] = useState<ConfirmationStatus>('Confirmed');
  const [comment, setComment] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>('Pending');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!clientName.trim()) return setError('Le nom du client est requis.');
    if (!productName.trim()) return setError('Le nom du produit est requis.');
    if (!price || isNaN(Number(price)) || Number(price) <= 0) return setError('Veuillez entrer un prix valide.');
    if (!city.trim()) return setError('La ville est requise.');
    if (!phone.trim()) return setError('Le numéro de téléphone est requis.');

    onAddOrder({
      clientName: clientName.trim(),
      productName: productName.trim(),
      price: Number(price),
      city: city.trim(),
      phone: phone.trim(),
      confirmationStatus,
      comment: comment.trim(),
      deliveryStatus,
    });

    // Reset Form
    setClientName('');
    setProductName('');
    setPrice('');
    setCity('');
    setPhone('');
    setComment('');
    setConfirmationStatus('Confirmed');
    setDeliveryStatus('Pending');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col gap-4" id="order-form">
      <div>
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-indigo-600" />
          Ajouter une Commande
        </h2>
        <p className="text-xs text-slate-500">Saisissez les détails de la commande pour l'enregistrer</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-100 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Client Infos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nom Client */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" /> Nom Client <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Smit Client"
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50"
          />
        </div>

        {/* Telephone */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" /> Téléphone <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nmra (ex: 0612345678)"
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50"
          />
        </div>
      </div>

      {/* Grid Product & Price */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nom Produit */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5 text-slate-400" /> Produit <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="Smit Product"
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50"
          />
        </div>

        {/* Prix */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-slate-400" /> Prix (DH) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Taman Price"
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50"
          />
        </div>
      </div>

      {/* Ville */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Ville <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Smit Mdina"
            list="moroccan-cities-list"
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50"
          />
          <datalist id="moroccan-cities-list">
            {MOROCCAN_CITIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Grid States (Confirmation, Delivery) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Statut Confirmation */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600">Statut Confirmation</label>
          <select
            value={confirmationStatus}
            onChange={(e) => setConfirmationStatus(e.target.value as ConfirmationStatus)}
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 bg-slate-50/50 transition cursor-pointer"
          >
            <option value="Confirmed">Confirmed (Confirmée)</option>
            <option value="Canceled">Canceled (Annulée)</option>
            <option value="Appel 1">Appel 1 (Tentative 1)</option>
            <option value="Appel 2">Appel 2 (Tentative 2)</option>
            <option value="Appel 3">Appel 3 (Tentative 3)</option>
          </select>
        </div>

        {/* Statut Livraison */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-600">Statut Livraison</label>
          <select
            value={deliveryStatus}
            onChange={(e) => setDeliveryStatus(e.target.value as DeliveryStatus)}
            className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 bg-slate-50/50 transition cursor-pointer"
          >
            <option value="Pending">Pending (En cours)</option>
            <option value="Delivered">Delivered (Livrée - Verre)</option>
            <option value="Canceled">Canceled (Annulée/Refusée - Rouge)</option>
            <option value="Retour">Retour (Retournée - Rouge)</option>
          </select>
        </div>
      </div>

      {/* Commentaire */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-600">Commentaire / Notes</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Moulah baghi livraison double sachet..."
          rows={2}
          className="w-full text-sm border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 transition bg-slate-50/50 resize-none"
        />
      </div>

      <button
        type="submit"
        className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-md cursor-pointer text-sm hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
      >
        <PlusCircle className="w-4 h-4" /> Enregistrer la Commande
      </button>
    </form>
  );
}
