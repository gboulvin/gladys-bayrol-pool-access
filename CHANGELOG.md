# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.0] - 2026-11-30

### Added

- First version of the Bayrol Pool Access integration, created from the Gladys JavaScript template.
- Bayrol Pool Access cloud client (account login, pH, redox and water temperature), cloud transport only.
- `Bayrol pool controller` device with pH, redox and temperature sensors, polled at the user's interval.
- Scene triggers `parameter_out_of_range` and `controller_offline`, scene action `refresh_measurements`, dashboard widget `pool_status`.
- `Test the Bayrol connection` configuration action; alert thresholds in the configuration.
- Real descriptions and texts in English, French, German and Spanish; cover image and documentation in four languages.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1), no bump needed.

### Removed

### Fixed

- The manifest `config_schema` uses the field type `string` instead of the invalid `text` (e-mail and controller id), so the store check passes.

- The template demo devices (weather station, plug, light, switch, motion sensor, camera), `src/weather.js` and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-bayrol-pool-access/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/gboulvin/gladys-bayrol-pool-access/releases/tag/v1.1.0
