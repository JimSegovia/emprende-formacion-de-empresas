



import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar, Menu, Clock, ChevronRight } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import Animated, { screenEntering, sectionEntering } from '@/components/ui/motion';
import { useAccountPreferences } from '@/lib/account-preferences-context';
import { useAuthSession } from '@/lib/auth-session-context';
import { fetchCalendarioEventos, getReadableCalendarioError, type CalendarioEvento } from '@/lib/calendario';

export default function CalendarioScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const router = useRouter();
  const { palette } = useAccountPreferences();
  const { accessToken } = useAuthSession();
  const [events, setEvents] = useState<CalendarioEvento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());

  useEffect(() => {
    const loadEvents = async () => {
      if (!accessToken) return;
      setIsLoading(true);
      setError(null);
      try {
        setEvents(await fetchCalendarioEventos(accessToken));
      } catch (loadError) {
        setError(getReadableCalendarioError(loadError));
      } finally {
        setIsLoading(false);
      }
    };

    void loadEvents();
  }, [accessToken]);

  const handleEventPress = (event: CalendarioEvento) => {
    Alert.alert(
      `${event.type} - ${event.referenceCode}`,
      `${event.title}\n\nFecha: ${new Date(event.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}\nEstado actual: ${event.status}`,
      [
        {
          text: 'Contactar cliente',
          onPress: () => Alert.alert('Llamar', 'Iniciando llamada con el cliente responsable...'),
        },
        {
          text: 'Ver detalles',
          onPress: () => {
            if (event.type === 'Cotización') {
              router.push('/(drawer)/(tabs)/cotizaciones');
            } else {
              router.push('/(drawer)/(tabs)/operaciones');
            }
          },
        },
        { text: 'Cerrar', style: 'cancel' }
      ]
    );
  };

  const groupEvents = (items: CalendarioEvento[]) => {
    const todayStr = new Date().toDateString();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toDateString();

    const groups: { [key: string]: CalendarioEvento[] } = {
      'Hoy': [],
      'Mañana': [],
      'Próximamente': [],
    };

    items.forEach((item) => {
      const itemDateStr = new Date(item.date).toDateString();
      if (itemDateStr === todayStr) {
        groups['Hoy'].push(item);
      } else if (itemDateStr === tomorrowStr) {
        groups['Mañana'].push(item);
      } else {
        groups['Próximamente'].push(item);
      }
    });

    return groups;
  };

  const grouped = groupEvents(events);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completado':
        return { border: 'border-emerald-500', bg: 'bg-emerald-50 text-emerald-700' };
      case 'En progreso':
        return { border: 'border-blue-500', bg: 'bg-blue-50 text-blue-700' };
      case 'En camino':
        return { border: 'border-amber-500', bg: 'bg-amber-50 text-amber-700' };
      default:
        return { border: 'border-slate-300', bg: 'bg-slate-50 text-slate-600' };
    }
  };

  const getFormatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '09:00 AM';
    }
  };

  const getFormatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
    } catch {
      return 'Pendiente';
    }
  };

  return (
    <Animated.View className="flex-1 bg-white" entering={screenEntering}>
      <Animated.View className="px-4 pb-4" style={{ paddingTop: Math.max(insets.top, 16) + 16, backgroundColor: palette.primary }} entering={sectionEntering(0)}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={openDrawer} className="mr-4">
              <Menu color="white" size={24} />
            </TouchableOpacity>
            <Text className="text-white text-xl font-semibold">Calendario</Text>
          </View>
          <Calendar color="white" size={22} />
        </View>
      </Animated.View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 24 }}>
        {isLoading ? (
          <View className="py-20 items-center justify-center">
            <ActivityIndicator size="large" color={palette.primary} />
            <Text className="mt-4 text-slate-500 font-medium">Sincronizando agenda...</Text>
          </View>
        ) : null}

        {error ? <Text className="text-rose-600 font-semibold mb-4 text-center">{error}</Text> : null}

        {!isLoading && events.length === 0 ? (
          <View className="py-12 items-center justify-center">
            <Text className="text-slate-400 text-base font-medium">No hay compromisos pendientes.</Text>
          </View>
        ) : null}

        {Object.keys(grouped).map((groupName, groupIdx) => {
          const groupEventsList = grouped[groupName];
          if (groupEventsList.length === 0) return null;

          return (
            <View key={groupName} className="mb-6">
              <Text className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-3 ml-1">
                {groupName}
              </Text>

              {groupEventsList.map((event, idx) => {
                const statusStyles = getStatusColor(event.status);
                const isQuote = event.type === 'Cotización';

                return (
                  <Animated.View
                    key={event.id}
                    className="mb-3"
                    entering={sectionEntering(idx + groupIdx * 3)}
                  >
                    <TouchableOpacity
                      onPress={() => handleEventPress(event)}
                      activeOpacity={0.8}
                      className="flex-row items-center bg-white rounded-3xl border border-slate-100 shadow-sm shadow-slate-100/50 overflow-hidden"
                    >
                      {/* Left border indicator */}
                      <View className={`w-2 h-full absolute left-0 ${isQuote ? 'bg-indigo-400' : 'bg-teal-500'}`} style={{ height: '100%' }} />

                      <View className="flex-1 py-4.5 pl-6 pr-4">
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center">
                            <Clock size={14} color="#64748b" />
                            <Text className="ml-1 text-xs font-semibold text-slate-500">
                              {getFormatTime(event.date)}
                            </Text>
                            {groupName === 'Próximamente' && (
                              <Text className="ml-2 text-xs font-medium text-indigo-600 capitalize">
                                • {getFormatDate(event.date)}
                              </Text>
                            )}
                          </View>
                          <View className={`rounded-full px-2 py-0.5 ${statusStyles.bg}`}>
                            <Text className="text-[10px] font-bold uppercase">{event.status}</Text>
                          </View>
                        </View>

                        <Text className="mt-2 text-base font-bold text-slate-800" numberOfLines={1}>
                          {event.title}
                        </Text>

                        <View className="mt-2 flex-row items-center justify-between">
                          <Text className="text-xs font-semibold text-slate-400">
                            {event.type} • {event.referenceCode}
                          </Text>
                          <ChevronRight size={16} color="#cbd5e1" />
                        </View>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </Animated.View>
  );
}
