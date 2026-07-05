import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Crown, Menu, Sparkles, AlertTriangle, Info } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import Animated, { screenEntering, sectionEntering } from '@/components/ui/motion';
import { useAccountPreferences } from '@/lib/account-preferences-context';
import { useAuthSession } from '@/lib/auth-session-context';

export default function AlertasProScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const router = useRouter();
  const { palette } = useAccountPreferences();
  const { isProSimulated } = useAuthSession();

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const mockAlerts = [
    {
      id: 'alert-1',
      title: 'Cobro vencido de cliente clave',
      description: 'Distribuidora Sur tiene un saldo vencido de S/ 4,500.00 por el pedido PED-2026-114 desde hace 3 días.',
      priority: 'high',
      date: 'Hace 2 horas',
      actionText: 'Llamar cliente',
      action: () => Alert.alert('Llamar cliente', 'Llamando a Distribuidora Sur (+51 987 654 321)...'),
    },
    {
      id: 'alert-2',
      title: 'Stock crítico detectado',
      description: 'Quedan únicamente 2 unidades del producto "Licencia Premium EmprendeX". Se sugiere reabastecer.',
      priority: 'medium',
      date: 'Hace 5 horas',
      actionText: 'Ver catálogo',
      action: () => router.push('/(drawer)/(tabs)/catalog'),
    },
    {
      id: 'alert-3',
      title: 'Seguimiento de cotización pendiente',
      description: 'La cotización COT-2026-085 para Supermercados Wong expira en 24 horas. Envía un recordatorio.',
      priority: 'medium',
      date: 'Ayer',
      actionText: 'Ver cotizaciones',
      action: () => router.push('/(drawer)/(tabs)/cotizaciones'),
    },
    {
      id: 'alert-4',
      title: 'Nueva oportunidad de venta',
      description: 'Se ha registrado una nueva solicitud de cotización para consultoría empresarial.',
      priority: 'low',
      date: 'Hace 2 días',
      actionText: 'Revisar',
      action: () => router.push('/(drawer)/(tabs)/cotizaciones'),
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return {
          bg: 'bg-rose-50 border-rose-100',
          text: 'text-rose-800',
          icon: <AlertTriangle size={20} color="#e11d48" />,
        };
      case 'medium':
        return {
          bg: 'bg-amber-50 border-amber-100',
          text: 'text-amber-800',
          icon: <AlertTriangle size={20} color="#d97706" />,
        };
      default:
        return {
          bg: 'bg-blue-50 border-blue-100',
          text: 'text-blue-800',
          icon: <Info size={20} color="#2563eb" />,
        };
    }
  };

  return (
    <Animated.View className="flex-1 bg-white" entering={screenEntering}>
      <Animated.View
        className="px-4 pb-4"
        style={{ paddingTop: Math.max(insets.top, 16) + 16, backgroundColor: palette.primary }}
        entering={sectionEntering(0)}
      >
        <View className="flex-row items-center">
          <TouchableOpacity onPress={openDrawer} className="mr-4">
            <Menu color="white" size={24} />
          </TouchableOpacity>
          <Text className="text-white text-xl font-semibold">Alertas inteligentes</Text>
        </View>
      </Animated.View>

      <ScrollView
        className="flex-1 px-5 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 24 }}
      >
        {isProSimulated ? (
          // Active Pro State - Functional Smart Alerts
          <>
            <Animated.View
              className="items-center rounded-[32px] border border-teal-100 bg-teal-50 px-6 py-6"
              entering={sectionEntering(1)}
            >
              <View className="relative mb-3 h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                <Bell size={30} color="#0d9488" />
                <View className="absolute -right-1 top-1">
                  <Sparkles size={16} color="#0d9488" />
                </View>
              </View>
              <Text className="text-center text-xl font-semibold text-teal-950">
                Panel de Alertas Inteligentes
              </Text>
              <Text className="mt-2 text-center text-xs leading-5 text-teal-900">
                Analizamos de forma automática el estado de tus cotizaciones, cobros y stock en tiempo real.
              </Text>
            </Animated.View>

            <View className="mt-6">
              <Text className="text-lg font-bold text-slate-800 mb-4">Alertas Recientes</Text>
              {mockAlerts.map((alert, index) => {
                const styles = getPriorityColor(alert.priority);
                return (
                  <Animated.View
                    key={alert.id}
                    className={`mb-4 rounded-[24px] border p-5 bg-white shadow-sm shadow-slate-100 ${styles.bg}`}
                    entering={sectionEntering(index + 2)}
                  >
                    <View className="flex-row items-start justify-between">
                      <View className="flex-row items-center flex-1 pr-2">
                        {styles.icon}
                        <Text className="ml-3 font-semibold text-slate-800 flex-1" numberOfLines={1}>
                          {alert.title}
                        </Text>
                      </View>
                      <Text className="text-xs text-slate-400 font-medium">{alert.date}</Text>
                    </View>
                    
                    <Text className="mt-3 text-sm leading-6 text-slate-600">
                      {alert.description}
                    </Text>

                    <View className="mt-4 flex-row justify-end">
                      <TouchableOpacity
                        className="rounded-xl px-4 py-2 bg-white border border-slate-200 shadow-sm"
                        onPress={alert.action}
                        activeOpacity={0.8}
                      >
                        <Text className="text-xs font-semibold text-slate-700">
                          {alert.actionText}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </Animated.View>
                );
              })}
            </View>

            <TouchableOpacity
              className="mt-6 items-center rounded-2xl py-4"
              style={{ backgroundColor: palette.primary }}
              onPress={() => router.push('/(drawer)/(tabs)/plan-pro')}
            >
              <Text className="text-lg font-semibold text-white">Gestionar suscripción Pro</Text>
            </TouchableOpacity>
          </>
        ) : (
          // Locked State - Free/MVP marketing page
          <>
            <Animated.View
              className="items-center rounded-[32px] border border-amber-100 bg-amber-50 px-6 py-8"
              entering={sectionEntering(1)}
            >
              <View className="relative mb-5 h-20 w-20 items-center justify-center rounded-full bg-white">
                <Crown size={38} color="#d97706" />
                <View className="absolute -right-1 top-1">
                  <Sparkles size={18} color="#f59e0b" />
                </View>
              </View>
              <Text className="text-center text-2xl font-semibold text-amber-950">
                Alertas inteligentes
              </Text>
              <Text className="mt-3 text-center text-sm leading-6 text-amber-900">
                Esta sección muestra claramente una funcionalidad premium disponible en el catálogo,
                pero bloqueada para el plan gratis del MVP.
              </Text>
            </Animated.View>

            <Animated.View
              className="mt-6 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm shadow-slate-100"
              entering={sectionEntering(2)}
            >
              <View className="mb-4 flex-row items-center justify-between">
                <View>
                  <Text className="text-lg font-semibold text-slate-800">Lo que desbloquea</Text>
                  <Text className="mt-1 text-sm text-slate-500">
                    Avisos automáticos para un control inteligente.
                  </Text>
                </View>
                <View className="h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: palette.primarySoft }}>
                  <Bell size={22} color={palette.primary} />
                </View>
              </View>

              <View className="mb-3 rounded-2xl bg-slate-50 p-4">
                <Text className="text-sm font-semibold text-slate-700">Alertas de cobros pendientes</Text>
                <View className="mt-4 h-12 rounded-2xl bg-slate-200" />
              </View>

              <View className="mb-3 rounded-2xl bg-slate-50 p-4">
                <Text className="text-sm font-semibold text-slate-700">Avisos de inventario bajo</Text>
                <View className="mt-4 h-12 rounded-2xl bg-slate-200" />
              </View>

              <View className="rounded-2xl bg-slate-50 p-4">
                <Text className="text-sm font-semibold text-slate-700">
                  Recordatorios de reuniones
                </Text>
                <View className="mt-4 h-12 rounded-2xl bg-slate-200" />
              </View>
            </Animated.View>

            <TouchableOpacity
              className="mt-6 items-center rounded-2xl py-4"
              style={{ backgroundColor: palette.primary }}
              onPress={() => router.push('/(drawer)/(tabs)/plan-pro')}
            >
              <Text className="text-lg font-semibold text-white">Ver planes premium</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </Animated.View>
  );
}
