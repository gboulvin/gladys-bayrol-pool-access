// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction`. Scene TRIGGERS are fired by the
// controller device (src/devices/controller.js). Never fire a scene event as a
// consequence of an action: a bound scene would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { readAndPublish } from './devices/controller.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now and return the fresh values to the following actions.
  async refresh_measurements(gladys, { config }) {
    logger.info('Scene action refresh_measurements');
    const { ph, redox, temperature } = await readAndPublish(gladys, config);
    return { ph, redox, temperature };
  },
};
