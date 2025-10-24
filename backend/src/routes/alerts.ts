import { Router } from 'express';
import { notifications } from '../services/notifications.js';
import { authenticate, AuthenticatedRequest, requireAdmin } from '../middleware/auth.js';
import { toPublicUser } from '../utils/transform.js';
import { store } from '../data/store.js';
import { helpRequestsStore } from '../data/helpRequests.js';

const router = Router();

router.post('/need-help', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { message, targets, location } = req.body as {
      message?: string;
      targets?: { token: string; provider?: 'fcm' | 'onesignal' }[];
      location?: { lat: number; lng: number; address?: string };
    };

    const user = req.userId ? store.findById(req.userId) : null;
    const publicUser = user ? toPublicUser(user) : undefined;

    const actions = [
      {
        id: 'call',
        text: 'Call',
      },
      {
        id: 'navigate',
        text: 'Navigate',
        url: location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : undefined,
      },
      {
        id: 'acknowledge',
        text: 'Acknowledge',
      },
    ];

    const notificationResults = await notifications.send({
      title: 'Emergency Assistance Needed',
      body: message || `${publicUser?.name ?? 'A circle member'} requested immediate help`,
      targets: targets ?? [],
      data: {
        type: 'need-help',
        requesterName: publicUser?.name ?? '',
        requesterEmail: publicUser?.email ?? '',
        lat: location?.lat?.toString() ?? '',
        lng: location?.lng?.toString() ?? '',
      },
      actions,
    });

    const rawLat = location?.lat;
    const rawLng = location?.lng;
    const parsedLat = typeof rawLat === 'string' ? Number.parseFloat(rawLat) : rawLat;
    const parsedLng = typeof rawLng === 'string' ? Number.parseFloat(rawLng) : rawLng;
    const hasValidCoordinates =
      typeof parsedLat === 'number' && Number.isFinite(parsedLat) && typeof parsedLng === 'number' && Number.isFinite(parsedLng);

    const normalizedLocation = hasValidCoordinates
      ? {
          lat: parsedLat!,
          lng: parsedLng!,
          address: location?.address,
        }
      : undefined;

    const saved = helpRequestsStore.add({
      user: publicUser ?? null,
      message: message || `${publicUser?.name ?? 'A circle member'} requested immediate help`,
      location: normalizedLocation,
      actions,
      notifications: notificationResults,
    });

    res.status(202).json({
      message: notificationResults.length ? 'Help notification sent' : 'Help request recorded',
      request: saved,
    });
  } catch (error) {
    console.error('Failed to dispatch help notification', error);
    res.status(500).json({ message: error instanceof Error ? error.message : 'Notification failed' });
  }
});

router.get('/recent', authenticate, requireAdmin, (_req, res) => {
  res.json({ requests: helpRequestsStore.recent() });
});

export default router;
