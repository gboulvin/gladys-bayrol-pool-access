# Bayrol Pool Access

Überwachen Sie Ihren Bayrol-Poolregler in Gladys: pH, Redox und Wassertemperatur, gelesen aus der Bayrol-Pool-Access-Cloud.

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store der externen Integrationen. Suchen Sie **Bayrol Pool Access** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie E-Mail und Passwort Ihres Bayrol-Pool-Access-Kontos sowie die Regler-ID (`cid`, sichtbar in der Adresse der Datenseite des Portals) ein. Optional: Alarmgrenzen (Standard pH 7,0–7,6, Redox 650–800 mV) und Aktualisierungsintervall (Standard 5 Minuten). **Bayrol-Verbindung testen** prüft Ihre Einstellungen.

Bayrol bietet keine offizielle API: Die Integration liest die Webansicht des Portals mit Ihrem Konto über die Cloud. Das Passwort bleibt in Gladys und wird nie protokolliert.

## Verwendung

Fügen Sie das Gerät **Bayrol pool controller** im Tab Erkennung hinzu: Es liefert pH, Redox und Wassertemperatur mit Verlauf.

## Szenen und Dashboards

- **Auslöser** _Poolwert außerhalb des Bereichs_: einmal ausgelöst, wenn pH oder Redox den Bereich verlassen (Variablen: parameter, direction, value, min, max).
- **Auslöser** _Regler nicht erreichbar_: einmal pro Ausfall der Bayrol-Cloud.
- **Aktion** _Poolwerte aktualisieren_: liest die Cloud sofort und liefert pH, Redox und Temperatur.
- **Widget** _Poolstatus_: Livewerte, Wasserqualität und Aktualisieren-Knopf.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-bayrol-pool-access/issues).
