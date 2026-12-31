# NEST iOS

This folder contains the native iOS wrapper for NEST.

- SwiftUI provides the native application shell.
- WKWebView renders the bundled web app.
- The web app is copied into `ios/NEST/Resources/Web` by the GitHub Actions workflow.
- The app loads the bundled `index.html`, so the shell does not depend on GitHub Pages being online.

The current wrapper is an initial build scaffold. Verify localStorage persistence and all local interactions on a physical iPhone before treating the app as a data-safe release.

## Build

The project is generated with XcodeGen from `project.yml`. The GitHub Actions workflow builds an unsigned device archive and packages the app as an unsigned IPA for a separate signing step (for example, siboot).
