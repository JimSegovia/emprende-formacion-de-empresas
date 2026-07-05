import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest, getReadableApiError } from '@/lib/api-client';

export type CalendarioEvento = {
  id: string;
  referenceCode: string;
  type: 'Pedido' | 'Cotización';
  title: string;
  status: string;
  date: string;
};

export async function fetchCalendarioEventos(accessToken: string) {
  try {
    const isSimulated = await AsyncStorage.getItem('emprendex:is_pro_simulated');
    if (isSimulated === 'true') {
      const today = new Date();
      
      const formatOffsetDate = (days: number, hours = 9, minutes = 0) => {
        const d = new Date(today);
        d.setDate(today.getDate() + days);
        d.setHours(hours, minutes, 0, 0);
        return d.toISOString();
      };

      return [
        {
          id: 'sim-1',
          referenceCode: 'COT-2026-081',
          type: 'Cotización',
          title: 'Seguimiento: Distribuidora Sur (Propuesta Mayorista)',
          status: 'En progreso',
          date: formatOffsetDate(0, 10, 30),
        },
        {
          id: 'sim-2',
          referenceCode: 'PED-2026-114',
          type: 'Pedido',
          title: 'Entrega: Lote de Materia Prima (Cliente Alfa)',
          status: 'Pendiente',
          date: formatOffsetDate(1, 14, 0),
        },
        {
          id: 'sim-3',
          referenceCode: 'COT-2026-085',
          type: 'Cotización',
          title: 'Presentación de catálogo: Supermercados Wong',
          status: 'Pendiente',
          date: formatOffsetDate(3, 11, 0),
        },
        {
          id: 'sim-4',
          referenceCode: 'PED-2026-102',
          type: 'Pedido',
          title: 'Cobro de saldo: Distribuidora del Centro S.A.C.',
          status: 'Completado',
          date: formatOffsetDate(-2, 16, 30),
        },
        {
          id: 'sim-5',
          referenceCode: 'PED-2026-119',
          type: 'Pedido',
          title: 'Recepción de mercadería de proveedores nacionales',
          status: 'En camino',
          date: formatOffsetDate(5, 9, 0),
        }
      ] as CalendarioEvento[];
    }
  } catch {
    // Continue to standard API fetch
  }

  return apiRequest<CalendarioEvento[]>('/calendario/events', { method: 'GET' }, accessToken);
}

export { getReadableApiError as getReadableCalendarioError };
