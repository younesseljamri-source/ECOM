export type ConfirmationStatus = 'Confirmed' | 'Canceled' | 'Appel 1' | 'Appel 2' | 'Appel 3';
export type DeliveryStatus = 'Pending' | 'Delivered' | 'Canceled' | 'Retour';

export interface Order {
  id: string;
  productName: string;
  price: number;
  clientName: string;
  city: string;
  phone: string;
  confirmationStatus: ConfirmationStatus;
  comment: string;
  deliveryStatus: DeliveryStatus;
  createdAt: string;
}

export interface SheetsSyncConfig {
  spreadsheetId: string;
  sheetName: string;
  apiKey: string;
  accessToken: string;
  isEnabled: boolean;
}

export interface CODMetrics {
  totalOrders: number;
  confirmedCount: number;
  canceledCount: number;
  appel1Count: number;
  appel2Count: number;
  appel3Count: number;
  
  deliveryTotal: number; // Sum of delivered, cancelled, retour
  deliveredCount: number;
  deliveryCanceledCount: number;
  retourCount: number;
  pendingCount: number;
  
  confirmationRate: number; // Confirmed / Total * 100
  deliveryRate: number; // Delivered / (Delivered + Canceled + Retour) OR Delivered / Confirmed
  totalRevenue: number; // Sum of prices of DELIVERED orders
  potentialRevenue: number; // Sum of prices of CONFIRMED orders
}
