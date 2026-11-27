
const SERVER_URL =
  'https://hellen-push-laboratorio.mastuestahellen.workers.dev/send';

interface ServerReply {
  accepted?: boolean;
  ticketId?: string;
  error?: string;
  detail?: unknown;
}

export async function requestPushFromServer(
  token: string
): Promise<string> {

  const response = await fetch(SERVER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ token }),
  });

  const data: ServerReply = await response.json();

  if (!response.ok || !data.accepted) {
    throw new Error(
      data.error ?? 'El servidor rechazó la solicitud'
    );
  }

  return data.ticketId ?? 'Sin número de ticket';
}
