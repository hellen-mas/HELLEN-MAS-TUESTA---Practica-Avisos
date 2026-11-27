import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ensureNotificationPermission, showLocalNotification, getExpoPushToken } from './src/notifications/localNotifications';
import { useState } from 'react';
import { requestPushFromServer } from './src/notifications/pushServer'; 

export default function App() {

  const [sending, setSending] = useState(false);

  const [serverStatus, setServerStatus] = useState(
    'Sin solicitud remota'
  );

  // BOTÓN 1: NOTIFICACIÓN LOCAL
  const handleLocalNotification = async () => {
    try {
      const allowed = await ensureNotificationPermission();

      if (!allowed) {
        Alert.alert(
          'Permiso denegado',
          'Activa las notificaciones en los ajustes.'
        );
        return;
      }

      await showLocalNotification();

      Alert.alert(
        'Notificación local',
        'El aviso aparecerá en unos segundos.'
      );

    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : String(error)
      );
    }
  };

  // BOTÓN 2: NOTIFICACIÓN REMOTA
  const handleRemoteNotification = async () => {

    try {
      setSending(true);

      setServerStatus('Obteniendo token de Expo...');

      const token = await getExpoPushToken();

      setServerStatus('Enviando solicitud a Cloudflare...');

      const ticketId = await requestPushFromServer(token);

      setServerStatus(
        `Expo aceptó el envío. Ticket: ${ticketId}`
      );

      Alert.alert(
        'Solicitud aceptada',
        'Expo aceptó la solicitud de notificación.'
      );

    } catch (error) {

      const message =
        error instanceof Error ? error.message : String(error);

      setServerStatus(`Error: ${message}`);

      Alert.alert('Error de notificación', message);

    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Laboratorio de avisos
      </Text>

      <Text style={styles.description}>
        Prueba las notificaciones locales y remotas
        mediante nuestro servidor.
      </Text>

      {/* PRIMER BOTÓN */}
      <Pressable
        style={styles.localButton}
        onPress={handleLocalNotification}
      >
        <Text style={styles.buttonText}>
          Enviar notificación local
        </Text>
      </Pressable>

      {/* SEGUNDO BOTÓN */}
      <Pressable
        style={[
          styles.remoteButton,
          sending && styles.disabled
        ]}
        onPress={handleRemoteNotification}
        disabled={sending}
      >

        {sending ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Pedir push al servidor
          </Text>
        )}

      </Pressable>

      <Text style={styles.status}>
        {serverStatus}
      </Text>

      <Text style={styles.footer}>
        Sistema de notificaciones con React Native,
        Cloudflare y Expo Push Service.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F7FAFC',
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172B4D',
    marginBottom: 12,
  },

  description: {
    textAlign: 'center',
    color: '#52616B',
    marginBottom: 25,
    lineHeight: 21,
  },

  localButton: {
    width: '100%',
    backgroundColor: '#087F8C',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },

  remoteButton: {
    width: '100%',
    backgroundColor: '#3B5BDB',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
  },

  disabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  status: {
    marginTop: 22,
    textAlign: 'center',
    color: '#243B53',
    lineHeight: 21,
  },

  footer: {
    marginTop: 25,
    color: '#718096',
    textAlign: 'center',
    fontSize: 12,
  },

});