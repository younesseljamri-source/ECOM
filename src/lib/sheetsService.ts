import { Order, ConfirmationStatus, DeliveryStatus } from '../types';

/**
 * Clean helper to extract Spreadsheet ID from standard Google Sheets sharing links
 */
export function extractSpreadsheetId(urlOrId: string): string {
  if (!urlOrId) return '';
  const match = urlOrId.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : urlOrId.trim();
}

/**
 * Check if the active Google Token is valid by making a fast lightweight call to user info
 */
export async function validateAccessToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`);
    return response.ok;
  } catch (error) {
    console.error('Failed to validate access token:', error);
    return false;
  }
}

/**
 * Initialize column headers in an empty or new Google Sheet
 */
export async function initializeSheetHeaders(
  spreadsheetId: string,
  accessToken: string,
  sheetName: string = 'Sheet1'
): Promise<boolean> {
  const headers = [
    [
      'ID de commande',
      'Nom Client',
      'Téléphone',
      'Produit',
      'Prix (DH)',
      'Ville',
      'Statut Confirmation',
      'Commentaire',
      'Statut Livraison',
      'Date de Création'
    ]
  ];

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A1:J1?valueInputOption=USER_ENTERED`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `${sheetName}!A1:J1`,
        majorDimension: 'ROWS',
        values: headers,
      }),
    });

    if (!response.ok) {
      console.warn('Could not write custom headers, might be a non-empty sheet', await response.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error writing headers to Google Sheets:', err);
    return false;
  }
}

/**
 * Pushes entire local orders array to Google Sheets, replacing the contents or appending them.
 * This ensures the sheet mirrors our exact current local state.
 */
export async function exportOrdersToSheets(
  spreadsheetId: string,
  accessToken: string,
  orders: Order[],
  sheetName: string = 'Sheet1'
): Promise<{ success: boolean; message: string }> {
  if (!spreadsheetId || !accessToken) {
    return { success: false, message: "Informations de connection ou ID de la feuille manquants." };
  }

  try {
    // 1. Ensure column headers exist first
    await initializeSheetHeaders(spreadsheetId, accessToken, sheetName);

    // 2. Prepare data values
    const rows = orders.map((o) => [
      o.id,
      o.clientName,
      o.phone,
      o.productName,
      o.price.toString(),
      o.city,
      o.confirmationStatus,
      o.comment,
      o.deliveryStatus,
      o.createdAt
    ]);

    // Complete values range including headers
    const allValues = [
      [
        'ID de commande',
        'Nom Client',
        'Téléphone',
        'Produit',
        'Prix (DH)',
        'Ville',
        'Statut Confirmation',
        'Commentaire',
        'Statut Livraison',
        'Date de Création'
      ],
      ...rows
    ];

    // Clear range first to empty old columns
    const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A1:J1000:clear`;
    await fetch(clearUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      }
    });

    // Write all rows in a single batch
    const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A1?valueInputOption=USER_ENTERED`;
    const response = await fetch(writeUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `${sheetName}!A1`,
        majorDimension: 'ROWS',
        values: allValues,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Sheets API Error: ${response.statusText} - ${errText}`);
    }

    return { 
      success: true, 
      message: `${orders.length} commandes ont été synchronisées avec succès sur Google Sheets !` 
    };

  } catch (error: any) {
    console.error('Error synchronizing with Google Sheets:', error);
    return { 
      success: false, 
      message: `La synchronisation a échoué: ${error.message || error}` 
    };
  }
}

/**
 * Pulls rows from Google Sheet, parses them back into Orders array, and returns them
 */
export async function importOrdersFromSheets(
  spreadsheetId: string,
  accessToken: string,
  sheetName: string = 'Sheet1'
): Promise<{ success: boolean; data?: Order[]; message: string }> {
  if (!spreadsheetId || !accessToken) {
    return { success: false, message: "Veuillez connecter votre compte Google Sheets d'abord." };
  }

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A2:J1000`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      // If code is 404/400, sheetName might be wrong
      throw new Error(`Erreur Sheets API: ${response.status} - ${response.statusText}`);
    }

    const json = await response.json();
    const rows: string[][] = json.values || [];

    if (rows.length === 0) {
      return { 
        success: true, 
        data: [], 
        message: "La feuille Google Sheet est vide (en dehors de la ligne d'en-tête)." 
      };
    }

    // Convert rows back to Order interface
    const importedOrders: Order[] = rows
      .filter((row) => row[0]) // Ensure ID is present
      .map((row, idx) => {
        return {
          id: row[0] || `order_${Date.now()}_${idx}`,
          clientName: row[1] || 'Inconnu',
          phone: row[2] || '',
          productName: row[3] || 'Produit',
          price: Number(row[4]) || 0,
          city: row[5] || 'Autre',
          confirmationStatus: (row[6] as ConfirmationStatus) || 'Confirmed',
          comment: row[7] || '',
          deliveryStatus: (row[8] as DeliveryStatus) || 'Pending',
          createdAt: row[9] || new Date().toISOString()
        };
      });

    return { 
      success: true, 
      data: importedOrders, 
      message: `${importedOrders.length} commandes chargées avec succès depuis Google Sheets !` 
    };

  } catch (error: any) {
    console.error('Error pulling from Google Sheets:', error);
    return { 
      success: false, 
      message: `Erreur lors de la récupération: ${error.message || error}` 
    };
  }
}
