import { Platform } from 'react-native'; 
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

const CHANNEL_ID = 'laboratorio'; // Identificador del canal en Android

Notifications.setNotificationHandler({ // Presenta el aviso incluso con la app abierta
    handleNotification: async() => ({
        shouldShowBanner: true, 
        shouldShowList: true, 
        shouldPlaySound: true, 
        shouldSetBadge: false,
    }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
        if (Platform.OS === 'android') { // Agrupa los servicios en canales
            await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
                name: 'Avisos de laboratorio',
                importance: Notifications.AndroidImportance.HIGH,
            });
        }

        let permission = await Notifications.getPermissionsAsync();
        if (!permission.granted) {
            permission = await Notifications.requestPermissionsAsync();
        }

        return permission.granted ||
            permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function showLocalNotification(): Promise<void> {
    await Notifications.scheduleNotificationAsync({
        content: { // Lo que se verá en la bandeja
            title: 'Hola mundo',
            body: `Prueba programada el ${new Date().toLocaleDateString('es-PE')}.`,
            sound: 'default',
        },
        trigger: { // Ordena una entrega única unos tres segundos después de pulsar el botón
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 2,
            channelId: CHANNEL_ID,
        }, // En iOS no es necesario el canal porque la promesa se resuelve cuando queda programada
    });
}

// Obtener token de notificaciones Expo
export async function getExpoPushToken(): Promise<string> {

  const allowed = await ensureNotificationPermission();

  if (!allowed) {
    throw new Error('Permiso de notificaciones denegado');
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    throw new Error('No se encontró el projectId de EAS');
  }

  const result = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return result.data;
}

