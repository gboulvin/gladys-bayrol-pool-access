# Bayrol Pool Access

Monitor your Bayrol pool controller from Gladys: pH, redox and water temperature, read from the Bayrol Pool Access cloud.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Bayrol Pool Access** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and fill in the e-mail and password of your Bayrol Pool Access account, and the controller id (`cid`, visible in the address of the portal's data page). Optionally set the alert thresholds (pH 7.0–7.6, redox 650–800 mV by default) and the refresh interval (5 minutes by default). Use **Test the Bayrol connection** to check your settings.

Bayrol offers no official API: the integration reads the web view of the portal with your account, over the cloud. The password stays in Gladys and is never logged.

## Usage

Add the **Bayrol pool controller** device from the Discovery tab: it exposes pH, redox and water temperature, with history.

## Scenes and dashboards

- **Trigger** _Pool parameter out of range_: fired once when pH or redox leaves its range (variables: parameter, direction, value, min, max).
- **Trigger** _Controller unreachable_: fired once per outage of the Bayrol cloud.
- **Action** _Refresh pool measurements_: reads the cloud now and returns pH, redox and temperature.
- **Widget** _Pool status_: live values, water quality and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-bayrol-pool-access/issues).
