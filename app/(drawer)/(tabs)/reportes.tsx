import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Share, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart2, Menu, TrendingUp, DollarSign, Percent, Download } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import Svg, { Rect, Text as SvgText, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, { screenEntering, sectionEntering } from '@/components/ui/motion';
import { useAccountPreferences } from '@/lib/account-preferences-context';
import { useAuthSession } from '@/lib/auth-session-context';
import { fetchReporteResumen, getReadableReportesError, type ReporteResumen } from '@/lib/reportes';
import { formatCurrencyValue } from '@/lib/runtime-config';

export default function ReportesScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const router = useRouter();
  const { palette } = useAccountPreferences();
  const { accessToken } = useAuthSession();
  const [summary, setSummary] = useState<ReporteResumen | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());

  useEffect(() => {
    const loadSummary = async () => {
      if (!accessToken) return;
      setIsLoading(true);
      setError(null);
      try {
        setSummary(await fetchReporteResumen(accessToken));
      } catch (loadError) {
        setError(getReadableReportesError(loadError));
      } finally {
        setIsLoading(false);
      }
    };

    void loadSummary();
  }, [accessToken]);

  // Compute profit margin
  const profitMarginPercent = useMemo(() => {
    if (!summary) return 0;
    const sales = parseFloat(summary.totalSales);
    const expenses = parseFloat(summary.totalExpenses);
    if (sales === 0) return 0;
    return Math.round(((sales - expenses) / sales) * 100);
  }, [summary]);

  const maxItemCount = useMemo(() => {
    if (!summary || summary.topItems.length === 0) return 1;
    return Math.max(...summary.topItems.map(item => item.count));
  }, [summary]);

  const handleDownloadPdf = async () => {
    if (isExporting || !summary) return;
    setIsExporting(true);
    try {
      // Simulate rendering PDF
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      const message = `📊 Reporte Financiero EmprendeX - Julio 2026\n` +
        `----------------------------------------\n` +
        `• Ventas Totales: S/ ${parseFloat(summary.totalSales).toLocaleString('es-PE', { minimumFractionDigits: 2 })}\n` +
        `• Gastos Totales: S/ ${parseFloat(summary.totalExpenses).toLocaleString('es-PE', { minimumFractionDigits: 2 })}\n` +
        `• Margen de Rentabilidad: ${profitMarginPercent}%\n` +
        `• Cobros Pendientes: S/ ${parseFloat(summary.pendingCollections).toLocaleString('es-PE', { minimumFractionDigits: 2 })}\n` +
        `----------------------------------------\n` +
        `Top Productos más Vendidos:\n` +
        summary.topItems.map((item, idx) => `${idx + 1}. ${item.name} (${item.count} ventas)`).join('\n') +
        `\n\nGenerado de forma automática desde EmprendeX Pro.`;

      await Share.share({
        title: 'Reporte Financiero Julio 2026',
        message: message,
      });
    } catch {
      Alert.alert('Error', 'No se pudo exportar el reporte en PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Animated.View className="flex-1 bg-white" entering={screenEntering}>
      <Animated.View className="px-4 pb-4" style={{ paddingTop: Math.max(insets.top, 16) + 16, backgroundColor: palette.primary }} entering={sectionEntering(0)}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={openDrawer} className="mr-4"><Menu color="white" size={24} /></TouchableOpacity>
            <Text className="text-white text-xl font-semibold">Reportes</Text>
          </View>
          <View className="flex-row items-center gap-4">
            {summary && (
              <TouchableOpacity onPress={handleDownloadPdf} disabled={isExporting}>
                {isExporting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Download color="white" size={22} />
                )}
              </TouchableOpacity>
            )}
            <BarChart2 color="white" size={22} />
          </View>
        </View>
      </Animated.View>
      
      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 24 }}>
        {isLoading ? (
          <View className="py-20 items-center justify-center">
            <ActivityIndicator size="large" color={palette.primary} />
            <Text className="mt-3 text-slate-500 font-medium">Analizando métricas del negocio...</Text>
          </View>
        ) : null}
        
        {error ? <Text className="text-rose-600 font-semibold mb-4 text-center">{error}</Text> : null}
        
        {summary ? (
          <>
            {/* Download PDF button banner */}
            <TouchableOpacity 
              className="mb-6 flex-row items-center justify-center rounded-3xl border border-dashed py-4 bg-slate-50"
              style={{ borderColor: palette.primaryBorder }}
              onPress={handleDownloadPdf}
              disabled={isExporting}
            >
              {isExporting ? (
                <ActivityIndicator color={palette.primary} size="small" />
              ) : (
                <>
                  <Download size={18} color={palette.primary} />
                  <Text className="ml-2 font-bold text-slate-700">Exportar Reporte a PDF</Text>
                </>
              )}
            </TouchableOpacity>
            <Animated.View className="flex-row justify-between mb-6" entering={sectionEntering(1)}>
              <View className="w-[48%] rounded-3xl border border-slate-100 bg-slate-50 p-4 shadow-sm shadow-slate-100/50">
                <View className="h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 mb-2">
                  <TrendingUp size={16} color="#059669" />
                </View>
                <Text className="text-xs text-slate-400 font-bold">Ventas Totales</Text>
                <Text className="mt-1 text-lg font-bold text-slate-800" numberOfLines={1}>
                  {formatCurrencyValue(summary.totalSales)}
                </Text>
              </View>
              
              <View className="w-[48%] rounded-3xl border border-slate-100 bg-slate-50 p-4 shadow-sm shadow-slate-100/50">
                <View className="h-8 w-8 items-center justify-center rounded-xl bg-rose-100 mb-2">
                  <DollarSign size={16} color="#e11d48" />
                </View>
                <Text className="text-xs text-slate-400 font-bold">Gastos Totales</Text>
                <Text className="mt-1 text-lg font-bold text-slate-800" numberOfLines={1}>
                  {formatCurrencyValue(summary.totalExpenses)}
                </Text>
              </View>
            </Animated.View>

            {/* Premium Interactive Bar Chart (SVG-based) */}
            <Animated.View className="mb-6 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100/50" entering={sectionEntering(2)}>
              <Text className="text-base font-bold text-slate-800 mb-4">Ventas por Semana (S/)</Text>
              
              <View className="items-center justify-center">
                <Svg width="300" height="180">
                  <Defs>
                    <LinearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0%" stopColor={palette.primary} stopOpacity="0.9" />
                      <Stop offset="100%" stopColor={palette.primarySoft} stopOpacity="0.2" />
                    </LinearGradient>
                  </Defs>
                  
                  {/* Grid Lines */}
                  <Line x1="40" y1="30" x2="280" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                  <Line x1="40" y1="75" x2="280" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                  <Line x1="40" y1="120" x2="280" y2="120" stroke="#f1f5f9" strokeWidth="1" />
                  <Line x1="40" y1="140" x2="280" y2="140" stroke="#cbd5e1" strokeWidth="1" />
                  
                  {/* Grid Labels (Y-axis) */}
                  <SvgText x="10" y="34" fill="#94a3b8" fontSize="10" fontWeight="bold">30k</SvgText>
                  <SvgText x="10" y="79" fill="#94a3b8" fontSize="10" fontWeight="bold">15k</SvgText>
                  <SvgText x="10" y="124" fill="#94a3b8" fontSize="10" fontWeight="bold">5k</SvgText>
                  <SvgText x="15" y="144" fill="#94a3b8" fontSize="10" fontWeight="bold">0</SvgText>

                  {/* Bars (Gradient rounded bars) */}
                  {/* Week 1: 18k */}
                  <Rect x="60" y="65" width="28" height="75" rx="6" fill="url(#chartGradient)" />
                  {/* Week 2: 24k */}
                  <Rect x="115" y="48" width="28" height="92" rx="6" fill="url(#chartGradient)" />
                  {/* Week 3: 15k */}
                  <Rect x="170" y="75" width="28" height="65" rx="6" fill="url(#chartGradient)" />
                  {/* Week 4: 28k */}
                  <Rect x="225" y="36" width="28" height="104" rx="6" fill="url(#chartGradient)" />

                  {/* Axis Labels (X-axis) */}
                  <SvgText x="62" y="160" fill="#64748b" fontSize="10" fontWeight="bold">Sem 1</SvgText>
                  <SvgText x="117" y="160" fill="#64748b" fontSize="10" fontWeight="bold">Sem 2</SvgText>
                  <SvgText x="172" y="160" fill="#64748b" fontSize="10" fontWeight="bold">Sem 3</SvgText>
                  <SvgText x="227" y="160" fill="#64748b" fontSize="10" fontWeight="bold">Sem 4</SvgText>
                </Svg>
              </View>
            </Animated.View>

            {/* Profit Margin Progress Bar */}
            <Animated.View className="mb-6 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100/50" entering={sectionEntering(3)}>
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <Percent size={18} color={palette.primary} />
                  <Text className="ml-2 text-base font-bold text-slate-800">Margen de Rentabilidad</Text>
                </View>
                <Text className="text-lg font-extrabold text-emerald-600">{profitMarginPercent}%</Text>
              </View>
              
              {/* Progress Bar Container */}
              <View className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <View className="h-full bg-emerald-500 rounded-full" style={{ width: `${profitMarginPercent}%` }} />
              </View>
              
              <Text className="mt-2 text-xs text-slate-400 font-medium">
                Tu margen operativo neto representa una excelente salud financiera para tu rubro.
              </Text>
            </Animated.View>

            {/* Top Selling Items rank & Progress */}
            <Animated.View className="mb-6 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100/50" entering={sectionEntering(4)}>
              <Text className="text-base font-bold text-slate-800 mb-4">Productos más Vendidos</Text>
              {summary.topItems.map((item, idx) => {
                const itemPercent = Math.round((item.count / maxItemCount) * 100);
                return (
                  <View key={item.name} className="mt-3">
                    <View className="flex-row justify-between items-center mb-1">
                      <View className="flex-row items-center flex-1 pr-2">
                        <View className="h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 mr-2">
                          <Text className="text-xs font-bold text-indigo-600">{idx + 1}</Text>
                        </View>
                        <Text className="font-semibold text-slate-700 text-sm flex-1" numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>
                      <Text className="text-xs font-bold text-slate-600">{item.count} ventas</Text>
                    </View>
                    
                    {/* Relative Bar */}
                    <View className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <View className="h-full bg-indigo-500 rounded-full" style={{ width: `${itemPercent}%` }} />
                    </View>
                  </View>
                );
              })}
            </Animated.View>

            {/* Quick action button */}
            <TouchableOpacity className="mt-4 items-center rounded-2xl py-4 bg-slate-800" onPress={() => router.push('/(drawer)/(tabs)/plan-pro')}>
              <Text className="text-base font-bold text-white">Gestionar Suscripción</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </ScrollView>
    </Animated.View>
  );
}


