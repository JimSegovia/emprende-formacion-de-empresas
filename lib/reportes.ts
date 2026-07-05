import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest, getReadableApiError } from '@/lib/api-client';

export type ReporteResumen = {
  totalSales: string;
  totalExpenses: string;
  pendingCollections: string;
  topItems: Array<{
    name: string;
    count: number;
  }>;
};

export type BusinessKpis = {
  businessId: string | null;
  timezone: string;
  localDate: string | null;
  generatedAt: string;
  dailySales: {
    today: string;
    yesterday: string;
    percentageChange: string;
  };
  orders: {
    totalToday: number;
    statuses: {
      pending: number;
      reserved: number;
      active: number;
      delivered: number;
      onTheWay: number;
    };
  };
  pendingCollections: {
    total: string;
  };
  newCustomers: {
    today: number;
    yesterday: number;
    differenceVsYesterday: number;
  };
};

export async function fetchReporteResumen(accessToken: string) {
  try {
    const isSimulated = await AsyncStorage.getItem('emprendex:is_pro_simulated');
    if (isSimulated === 'true') {
      return {
        totalSales: '84500.00',
        totalExpenses: '32100.00',
        pendingCollections: '15400.00',
        topItems: [
          { name: 'Consultoría Estratégica Mensual', count: 24 },
          { name: 'Licencia Premium EmprendeX', count: 18 },
          { name: 'Pack Agro-Exportación Básico', count: 12 },
        ],
      } as ReporteResumen;
    }
  } catch {
    // Continue to API
  }

  return apiRequest<ReporteResumen>('/reportes/overview', { method: 'GET' }, accessToken);
}

export async function fetchBusinessKpis(
  accessToken: string,
  timezone = 'America/Lima',
) {
  try {
    const isSimulated = await AsyncStorage.getItem('emprendex:is_pro_simulated');
    if (isSimulated === 'true') {
      return {
        businessId: 'simulated-biz-id',
        timezone,
        localDate: new Date().toISOString().split('T')[0],
        generatedAt: new Date().toISOString(),
        dailySales: {
          today: '1250.00',
          yesterday: '980.00',
          percentageChange: '+27.5%',
        },
        orders: {
          totalToday: 5,
          statuses: {
            pending: 1,
            reserved: 0,
            active: 2,
            delivered: 2,
            onTheWay: 0,
          },
        },
        pendingCollections: {
          total: '15400.00',
        },
        newCustomers: {
          today: 3,
          yesterday: 1,
          differenceVsYesterday: 2,
        },
      } as BusinessKpis;
    }
  } catch {
    // Continue to API
  }

  return apiRequest<BusinessKpis>(
    `/reportes/kpis?timezone=${encodeURIComponent(timezone)}`,
    { method: 'GET' },
    accessToken,
  );
}

export { getReadableApiError as getReadableReportesError };
