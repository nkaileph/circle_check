import { config } from '../config.js';

export interface ActionButton {
  id: string;
  text: string;
  icon?: string;
  url?: string;
}

export interface NotificationTarget {
  token: string;
  provider?: 'fcm' | 'onesignal';
}

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  actions?: ActionButton[];
  targets: NotificationTarget[];
}

export interface NotificationResult {
  provider: 'fcm' | 'onesignal';
  tokens: number;
}

class NotificationService {
  private isFcmConfigured() {
    return Boolean(config.fcmServerKey);
  }

  private isOneSignalConfigured() {
    return Boolean(config.oneSignalAppId && config.oneSignalApiKey);
  }

  private async sendViaFcm(payload: NotificationPayload, tokens: string[]) {
    if (!this.isFcmConfigured()) {
      throw new Error('FCM is not configured');
    }

    const fcmBody = {
      registration_ids: tokens,
      notification: {
        title: payload.title,
        body: payload.body,
        click_action: payload.actions?.[0]?.url,
      },
      data: {
        ...payload.data,
        actions: payload.actions ? JSON.stringify(payload.actions) : undefined,
      },
    };

    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `key=${config.fcmServerKey}`,
      },
      body: JSON.stringify(fcmBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`FCM request failed: ${response.status} ${errorText}`);
    }
  }

  private async sendViaOneSignal(payload: NotificationPayload, tokens: string[]) {
    if (!this.isOneSignalConfigured()) {
      throw new Error('OneSignal is not configured');
    }

    const requestBody = {
      app_id: config.oneSignalAppId,
      include_player_ids: tokens,
      headings: { en: payload.title },
      contents: { en: payload.body },
      data: payload.data,
      buttons:
        payload.actions?.map((action) => ({
          id: action.id,
          text: action.text,
          icon: action.icon,
        })) ?? undefined,
      web_buttons:
        payload.actions?.map((action) => ({
          id: action.id,
          text: action.text,
          icon: action.icon,
          url: action.url,
        })) ?? undefined,
    };

    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: `Basic ${config.oneSignalApiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OneSignal request failed: ${response.status} ${errorText}`);
    }
  }

  async send(payload: NotificationPayload): Promise<NotificationResult[]> {
    const fcmTokens: string[] = [];
    const oneSignalTokens: string[] = [];

    payload.targets?.forEach((target) => {
      const provider = target.provider || (config.notificationsProvider as 'fcm' | 'onesignal' | undefined);
      if (provider === 'onesignal') {
        oneSignalTokens.push(target.token);
      } else {
        fcmTokens.push(target.token);
      }
    });

    const results: NotificationResult[] = [];
    const operations: Promise<void>[] = [];

    if (fcmTokens.length) {
      operations.push(
        this.sendViaFcm(payload, fcmTokens).then(() => {
          results.push({ provider: 'fcm', tokens: fcmTokens.length });
        }),
      );
    }

    if (oneSignalTokens.length) {
      operations.push(
        this.sendViaOneSignal(payload, oneSignalTokens).then(() => {
          results.push({ provider: 'onesignal', tokens: oneSignalTokens.length });
        }),
      );
    }

    if (operations.length) {
      await Promise.all(operations);
    }

    return results;
  }
}

export const notifications = new NotificationService();
