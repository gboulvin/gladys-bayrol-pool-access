// -----------------------------------------------------------------------------
// Dashboard widget: the pool at a glance (live pH, redox, temperature, alerts,
// a refresh button). Content is declarative, rendered by the Gladys core.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  WIDGET_COLORS,
} from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { FEATURE, controller, currentAlerts, readAndPublish } from './devices/controller.js';

const logger = createLogger({ name: 'widgets' });

export const POOL_STATUS_WIDGET = 'pool_status';
const ACTIONS = { REFRESH: 'refresh' };

const PARAMETER_LABELS = {
  [FEATURE.PH]: { en: 'pH', fr: 'pH', de: 'pH', es: 'pH' },
  [FEATURE.REDOX]: { en: 'Redox', fr: 'Redox', de: 'Redox', es: 'Redox' },
};

function featureId(gladys, config, category) {
  return controller
    .buildDevice(gladys, config)
    .features.find((feature) => feature.category === category).external_id;
}

export const WIDGETS = {
  [POOL_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${POOL_STATUS_WIDGET}`);
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: {
                en: 'Fill in the Bayrol account in the integration settings.',
                fr: "Renseignez le compte Bayrol dans la configuration de l'intégration.",
                de: 'Bayrol-Konto in den Einstellungen der Integration eintragen.',
                es: 'Introduce la cuenta de Bayrol en la configuración de la integración.',
              },
            },
          ],
        };
      }
      const alerts = currentAlerts();
      return {
        ttl_seconds: 300,
        components: [
          // Live tiles: they follow the published states.
          {
            type: 'value',
            label: PARAMETER_LABELS[FEATURE.PH],
            icon: 'droplet',
            device_feature: featureId(gladys, config, DEVICE_FEATURE_CATEGORIES.PH_SENSOR),
          },
          {
            type: 'value',
            label: PARAMETER_LABELS[FEATURE.REDOX],
            icon: 'activity',
            device_feature: featureId(gladys, config, DEVICE_FEATURE_CATEGORIES.ORP_SENSOR),
          },
          {
            type: 'value',
            label: { en: 'Water', fr: 'Eau', de: 'Wasser', es: 'Agua' },
            icon: 'thermometer',
            device_feature: featureId(gladys, config, DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Water quality',
                  fr: "Qualité de l'eau",
                  de: 'Wasserqualität',
                  es: 'Calidad del agua',
                },
                icon: alerts.length ? 'alert-triangle' : 'check-circle',
                value: alerts.length
                  ? alerts.map((key) => PARAMETER_LABELS[key].en).join(', ')
                  : { en: 'All good', fr: 'Tout va bien', de: 'Alles in Ordnung', es: 'Todo bien' },
                color: alerts.length ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh now',
              fr: 'Actualiser',
              de: 'Jetzt aktualisieren',
              es: 'Actualizar ahora',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${POOL_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await readAndPublish(gladys, config);
        return {
          en: 'Measurements updated.',
          fr: 'Mesures mises à jour.',
          de: 'Messwerte aktualisiert.',
          es: 'Mediciones actualizadas.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
